//+------------------------------------------------------------------+
//| BX Terminal Sync: sends your FINISHED trades to bxtrades.com     |
//|                                                                  |
//| It only reads history. There is no order code in this file, so   |
//| it can't open, change or close a trade. It never sends your      |
//| login, password, name or full account number (last 4 digits      |
//| only, so you can tell your accounts apart).                      |
//|                                                                  |
//| Setup: bxtrades.com/terminal > Update my accounts > Connect MT5  |
//+------------------------------------------------------------------+
#property copyright "BXTrades"
#property link      "https://bxtrades.com/terminal"
#property version   "1.00"

input string InpKey  = "";   // Your BX key (starts with BX-)
input int    InpDays = 90;   // How many days of history to send the first time

const string URL    = "https://slodbtbaxiibgvtggasj.supabase.co/rest/v1/rpc/mt5_push";
const string APIKEY = "sb_publishable_Uh1EFWACwfNcZf9eVfhkZA_umjcXy_r"; // public by design

struct Pos
  {
   long     id;
   string   sym;
   int      dir;      // +1 long, -1 short
   double   open_vol; // what's still open, signed
   double   in_vol, in_val, out_vol, out_val, net;
   datetime opened, closed;
  };

bool   g_dirty = true;
string g_mark;

int OnInit()
  {
   if(StringLen(InpKey) != 35 || StringFind(InpKey, "BX-") != 0)
     {
      Comment("BX Terminal: paste your key in the Inputs tab. It starts with BX-");
      return(INIT_PARAMETERS_INCORRECT);
     }
   g_mark = "BXsync_" + (string)AccountInfoInteger(ACCOUNT_LOGIN) + "_" + StringSubstr(InpKey, 3, 8);
   EventSetTimer(30);
   Comment("BX Terminal: starting...");
   return(INIT_SUCCEEDED);
  }

void OnDeinit(const int reason) { EventKillTimer(); Comment(""); }

void OnTradeTransaction(const MqlTradeTransaction &t, const MqlTradeRequest &rq, const MqlTradeResult &rs)
  {
   if(t.type == TRADE_TRANSACTION_DEAL_ADD) g_dirty = true;
  }

void OnTimer()
  {
   static datetime last = 0;
   if(!TerminalInfoInteger(TERMINAL_CONNECTED)) return;
   if(!g_dirty && TimeLocal() - last < 900) return;   // otherwise look again every 15 minutes
   if(Sync()) { g_dirty = false; last = TimeLocal(); }
  }

string Num(const double v, const int digits) { return DoubleToString(v, digits); }

string Clean(string s)
  {
   StringReplace(s, "\\", ""); StringReplace(s, "\"", "");
   StringReplace(s, "\n", " "); StringReplace(s, "\r", " "); StringReplace(s, "\t", " ");
   return(s);
  }

string AccountTag()
  {
   string login = (string)AccountInfoInteger(ACCOUNT_LOGIN);
   int n = StringLen(login);
   string tail = n > 4 ? StringSubstr(login, n - 4) : login;
   return(StringSubstr(Clean(AccountInfoString(ACCOUNT_COMPANY)), 0, 50) + " " + tail + " " + AccountInfoString(ACCOUNT_CURRENCY));
  }

int Find(Pos &p[], const long id)
  {
   for(int i = ArraySize(p) - 1; i >= 0; i--) if(p[i].id == id) return(i);
   return(-1);
  }

bool Sync()
  {
   datetime now = TimeTradeServer();
   // server time to UTC, to the nearest half hour
   int shift = (int)MathRound((double)(now - TimeGMT()) / 1800.0) * 1800;
   datetime done = GlobalVariableCheck(g_mark) ? (datetime)(long)GlobalVariableGet(g_mark) : 0;
   datetime want = done > 0 ? done - 86400 : now - (datetime)(MathMax(1, InpDays) * 86400);

   // look back further than needed, so a trade opened long ago still has its entry
   if(!HistorySelect(want - 120 * 86400, now + 86400)) { Comment("BX Terminal: couldn't read history yet."); return(false); }

   Pos p[];
   int total = HistoryDealsTotal();
   for(int i = 0; i < total; i++)
     {
      ulong d = HistoryDealGetTicket(i);
      if(d == 0) continue;
      long type = HistoryDealGetInteger(d, DEAL_TYPE);
      if(type != DEAL_TYPE_BUY && type != DEAL_TYPE_SELL) continue;   // skips deposits and withdrawals
      long   id  = HistoryDealGetInteger(d, DEAL_POSITION_ID);
      double vol = HistoryDealGetDouble(d, DEAL_VOLUME), px = HistoryDealGetDouble(d, DEAL_PRICE);
      int    dir = type == DEAL_TYPE_BUY ? 1 : -1;
      int    k   = Find(p, id);
      if(k < 0)
        {
         if(HistoryDealGetInteger(d, DEAL_ENTRY) != DEAL_ENTRY_IN) continue;   // opened before our window
         k = ArraySize(p); ArrayResize(p, k + 1, 256);
         p[k].id = id; p[k].sym = HistoryDealGetString(d, DEAL_SYMBOL); p[k].dir = dir;
         p[k].open_vol = 0; p[k].in_vol = 0; p[k].in_val = 0; p[k].out_vol = 0; p[k].out_val = 0; p[k].net = 0;
         p[k].opened = (datetime)HistoryDealGetInteger(d, DEAL_TIME); p[k].closed = 0;
        }
      p[k].open_vol += dir * vol;
      if(dir == p[k].dir) { p[k].in_vol += vol; p[k].in_val += vol * px; }
      else                { p[k].out_vol += vol; p[k].out_val += vol * px; }
      p[k].net += HistoryDealGetDouble(d, DEAL_PROFIT) + HistoryDealGetDouble(d, DEAL_SWAP) + HistoryDealGetDouble(d, DEAL_COMMISSION) + HistoryDealGetDouble(d, DEAL_FEE);
      p[k].closed = (datetime)HistoryDealGetInteger(d, DEAL_TIME);
     }

   string rows = ""; int n = 0, sent = 0;
   for(int i = 0; i < ArraySize(p); i++)
     {
      if(MathAbs(p[i].open_vol) > 0.0000001 || p[i].closed < want || p[i].out_vol <= 0) continue;   // still open, or already sent
      rows += (n > 0 ? "," : "") + "{\"ticket\":" + (string)p[i].id + ",\"sym\":\"" + StringSubstr(Clean(p[i].sym), 0, 32) + "\",\"side\":\"" + (p[i].dir > 0 ? "Long" : "Short") +
              "\",\"lots\":" + Num(p[i].in_vol, 4) + ",\"opened\":" + (string)((long)p[i].opened - shift) + ",\"closed\":" + (string)((long)p[i].closed - shift) +
              ",\"px_in\":" + Num(p[i].in_val / p[i].in_vol, 8) + ",\"px_out\":" + Num(p[i].out_val / p[i].out_vol, 8) + ",\"net\":" + Num(p[i].net, 2) + "}";
      n++;
      if(n == 100) { if(!Send(rows)) return(false); sent += n; rows = ""; n = 0; }
     }
   if(n > 0) { if(!Send(rows)) return(false); sent += n; }
   GlobalVariableSet(g_mark, (double)(long)now);
   Comment("BX Terminal: up to date at " + TimeToString(TimeLocal(), TIME_MINUTES) + ". Read only, it never trades.");
   return(true);
  }

bool Send(const string rows)
  {
   string body = "{\"p_key\":\"" + InpKey + "\",\"p_acct\":\"" + AccountTag() + "\",\"p_rows\":[" + rows + "]}";
   char data[], back[]; string heads;
   int len = StringToCharArray(body, data, 0, WHOLE_ARRAY, CP_UTF8) - 1;   // without the closing zero
   ArrayResize(data, len);
   ResetLastError();
   int code = WebRequest("POST", URL, "Content-Type: application/json\r\napikey: " + APIKEY + "\r\n", 10000, data, back, heads);
   if(code == 200) return(true);
   if(code == -1)
     {
      int e = GetLastError();
      Comment(e == 4014 ? "BX Terminal: allow the web address first. Tools > Options > Expert Advisors, tick 'Allow WebRequest' and add https://slodbtbaxiibgvtggasj.supabase.co"
                        : "BX Terminal: no connection (error " + (string)e + "). Trying again soon.");
      return(false);
     }
   string why = CharArrayToString(back, 0, WHOLE_ARRAY, CP_UTF8);
   Comment(StringFind(why, "unknown key") >= 0 || StringFind(why, "bad key") >= 0 ? "BX Terminal: that key isn't connected. Make a new one at bxtrades.com/terminal"
                                                                                  : "BX Terminal: the site said no (" + (string)code + "). Trying again soon.");
   return(false);
  }
