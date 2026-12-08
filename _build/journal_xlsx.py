"""Builds templates/bxtrades-trading-journal.xlsx: a free journal spreadsheet with R worked out per trade and a stats tab."""
import os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "templates", "bxtrades-trading-journal.xlsx")
N = 500                       # rows ready for trades
LAST = N + 1
F = "Arial"
INK, MUTED = "1D1C1A", "6A645A"
INPUT = PatternFill("solid", fgColor="FBF6E3")     # cells you type in
HEAD = PatternFill("solid", fgColor="1D1C1A")
GOLD = PatternFill("solid", fgColor="F6D64A")
SOFT = PatternFill("solid", fgColor="F3EFE6")
thin = Side(style="thin", color="DDD6C7")
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
FEELINGS = ["Calm", "Confident", "Patient", "Rushed", "Anxious", "FOMO", "Revenge", "Bored"]
EXITS = ["Target hit", "Stop hit", "Moved to breakeven", "Trailed out", "Closed early", "End of session"]

wb = Workbook()

# ---------- Start here ----------
s = wb.active; s.title = "Start here"
s.sheet_view.showGridLines = False
s.column_dimensions["A"].width = 3; s.column_dimensions["B"].width = 26; s.column_dimensions["C"].width = 80
s["B2"] = "BXTrades trading journal"; s["B2"].font = Font(name=F, size=20, bold=True, color=INK)
s["B3"] = "Free from bxtrades.com/templates. Log every trade, and the Stats tab does the maths."; s["B3"].font = Font(name=F, size=11, color=MUTED)
rows = [
    ("How to use it", ""),
    ("1. Trades tab", "One row per trade. Type only in the cream cells. The grey columns (Result and Planned R:R) work themselves out."),
    ("2. Direction", "Pick Long or Short from the list. It decides which way the result is counted."),
    ("3. Prices", "Entry, stop and exit are prices. Target is optional (it's used for Planned R:R)."),
    ("4. Result (R)", "How many times your risk you made or lost. +2R means you made twice what you risked; −1R means you lost what you risked."),
    ("5. Grade", "A = textbook, B = one small slip, C = sloppy or forced. Grade how you took it, not how it ended."),
    ("6. Stats tab", "Win rate, average R, profit factor, and your results by grade and by feeling. Nothing to type there."),
    ("Example row", "Row 2 of the Trades tab is an example. Overwrite it with your first real trade."),
    ("Want it automatic?", "The free online journal at bxtrades.com/journal does all of this, plus screenshots, a P/L calendar and share cards."),
    ("Note", "For education only, not financial advice."),
]
r = 5
for a, b in rows:
    s.cell(r, 2, a).font = Font(name=F, size=11, bold=True, color=INK)
    c = s.cell(r, 3, b); c.font = Font(name=F, size=11, color=INK); c.alignment = Alignment(wrap_text=True, vertical="top")
    s.row_dimensions[r].height = 30 if len(b) > 85 else 18
    r += 1
s["B5"].font = Font(name=F, size=13, bold=True, color=INK)
k = s.cell(r + 1, 2, "Key"); k.font = Font(name=F, size=11, bold=True)
c = s.cell(r + 2, 2, "Cream cell"); c.fill = INPUT; c.border = BOX; c.font = Font(name=F, size=10)
s.cell(r + 2, 3, "You type here").font = Font(name=F, size=10, color=MUTED)
c = s.cell(r + 3, 2, "Grey cell"); c.fill = SOFT; c.border = BOX; c.font = Font(name=F, size=10)
s.cell(r + 3, 3, "Worked out for you: don't type over it").font = Font(name=F, size=10, color=MUTED)

# ---------- Trades ----------
t = wb.create_sheet("Trades")
cols = [("Date", 12), ("Market", 11), ("Long / Short", 12), ("Setup", 20), ("Entry", 11), ("Stop", 11), ("Target", 11), ("Exit", 11),
        ("Result (R)", 11), ("Planned R:R", 11), ("Grade", 8), ("Feeling", 12), ("Followed plan?", 13), ("Why you exited", 18), ("One lesson", 44)]
for i, (h, w) in enumerate(cols, 1):
    c = t.cell(1, i, h); c.font = Font(name=F, size=10, bold=True, color="FFFFFF"); c.fill = HEAD
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True); c.border = BOX
    t.column_dimensions[c.column_letter].width = w
t.row_dimensions[1].height = 30
t.freeze_panes = "A2"
example = ["2026-12-01", "NQ", "Long", "NY open pullback", 21000, 20980, 21060, 21040, None, None, "A", "Calm", "Yes", "Closed early", "Took profit before the target. Trust the plan."]
for row in range(2, LAST + 1):
    for col in range(1, 16):
        c = t.cell(row, col); c.font = Font(name=F, size=10, color=INK); c.border = BOX
        c.fill = SOFT if col in (9, 10) else INPUT
        if col in (5, 6, 7, 8): c.number_format = "#,##0.#####"
    t.cell(row, 1).number_format = "yyyy-mm-dd"
    # R: (exit − entry) ÷ (entry − stop) for longs, the other way round for shorts. Blank until entry, stop and exit are filled.
    t.cell(row, 9, f'=IF(OR(E{row}="",F{row}="",H{row}=""),"",IFERROR(IF(C{row}="Short",(E{row}-H{row})/(F{row}-E{row}),(H{row}-E{row})/(E{row}-F{row})),""))').number_format = '+0.00"R";-0.00"R";0.00"R"'
    t.cell(row, 10, f'=IF(OR(E{row}="",F{row}="",G{row}=""),"",IFERROR(ABS(G{row}-E{row})/ABS(E{row}-F{row}),""))').number_format = '"1:"0.0'
    t.cell(row, 9).alignment = t.cell(row, 10).alignment = Alignment(horizontal="center")
for i, v in enumerate(example, 1):
    if v is not None:
        t.cell(2, i, v)
from datetime import date
t.cell(2, 1).value = date(2026, 12, 1)
t.cell(2, 15).font = Font(name=F, size=10, italic=True, color=MUTED)
t.cell(2, 4).font = Font(name=F, size=10, italic=True, color=MUTED)
rng = lambda col: f"{col}2:{col}{LAST}"  # noqa: E731
for col, opts in (("C", ["Long", "Short"]), ("K", ["A", "B", "C"]), ("L", FEELINGS), ("M", ["Yes", "No"]), ("N", EXITS)):
    dv = DataValidation(type="list", formula1='"' + ",".join(opts) + '"', allow_blank=True)
    dv.error, dv.errorTitle = "Pick one from the list.", "Not on the list"
    t.add_data_validation(dv); dv.add(rng(col))
green = Font(name=F, size=10, bold=True, color="1F7A4D"); red = Font(name=F, size=10, bold=True, color="B5392B")
t.conditional_formatting.add(rng("I"), CellIsRule(operator="greaterThan", formula=["0"], font=green))
t.conditional_formatting.add(rng("I"), CellIsRule(operator="lessThan", formula=["0"], font=red))

# ---------- Stats ----------
st = wb.create_sheet("Stats")
st.sheet_view.showGridLines = False
for col, w in zip("ABCDEFG", (3, 24, 14, 3, 18, 12, 12)):
    st.column_dimensions[col].width = w
st["B2"] = "Your stats"; st["B2"].font = Font(name=F, size=18, bold=True)
st["B3"] = "Worked out from the Trades tab. Nothing to type here."; st["B3"].font = Font(name=F, size=10, color=MUTED)
R, G_, FE, P = "Trades!$I$2:$I$" + str(LAST), "Trades!$K$2:$K$" + str(LAST), "Trades!$L$2:$L$" + str(LAST), "Trades!$M$2:$M$" + str(LAST)
NUM = '">-1E+300"'   # counts cells that hold a result (numbers only)
stats = [
    ("Trades", f"=COUNTIF({R},{NUM})", "0"),
    ("Wins", f'=COUNTIF({R},">0")', "0"),
    ("Losses", f'=COUNTIF({R},"<0")', "0"),
    ("Win rate", "=IFERROR(C6/C5,0)", "0.0%"),
    ("Total result", f"=SUM({R})", '+0.00"R";-0.00"R";0.00"R"'),
    ("Average per trade", f"=IFERROR(AVERAGE({R}),0)", '+0.00"R";-0.00"R";0.00"R"'),
    ("Average win", f'=IFERROR(AVERAGEIF({R},">0"),0)', '+0.00"R";-0.00"R";0.00"R"'),
    ("Average loss", f'=IFERROR(AVERAGEIF({R},"<0"),0)', '+0.00"R";-0.00"R";0.00"R"'),
    ("Profit factor", f'=IF(COUNTIF({R},"<0")=0,"No losses yet",SUMIF({R},">0")/-SUMIF({R},"<0"))', "0.00"),
    ("Best trade", f"=IF(C5=0,0,MAX({R}))", '+0.00"R";-0.00"R";0.00"R"'),
    ("Worst trade", f"=IF(C5=0,0,MIN({R}))", '+0.00"R";-0.00"R";0.00"R"'),
    ("Followed your plan", f'=IFERROR(COUNTIF({P},"Yes")/(COUNTIF({P},"Yes")+COUNTIF({P},"No")),0)', "0%"),
]
for i, (label, f, fmt) in enumerate(stats):
    rr = 5 + i
    a = st.cell(rr, 2, label); a.font = Font(name=F, size=11); a.border = BOX; a.fill = SOFT
    b = st.cell(rr, 3, f); b.font = Font(name=F, size=11, bold=True); b.number_format = fmt; b.border = BOX; b.alignment = Alignment(horizontal="right")
st["B17"] = "Profit factor: what you won ÷ what you lost. Above 1 means you're making money overall."; st["B17"].font = Font(name=F, size=9, italic=True, color=MUTED)


def table(top, title, keys, col_range):
    st.cell(top, 5, title).font = Font(name=F, size=12, bold=True)
    for j, h in enumerate(("", "Trades", "Average R"), 5):
        c = st.cell(top + 1, j, h or "Group"); c.font = Font(name=F, size=10, bold=True, color="FFFFFF"); c.fill = HEAD; c.border = BOX
    for i, k in enumerate(keys):
        rr = top + 2 + i
        a = st.cell(rr, 5, k); a.font = Font(name=F, size=10); a.border = BOX; a.fill = SOFT
        b = st.cell(rr, 6, f'=COUNTIFS({col_range},"{k}",{R},{NUM})'); b.font = Font(name=F, size=10); b.border = BOX
        c = st.cell(rr, 7, f'=IFERROR(AVERAGEIFS({R},{col_range},"{k}"),"")'); c.font = Font(name=F, size=10, bold=True); c.border = BOX
        c.number_format = '+0.00"R";-0.00"R";0.00"R"'


table(4, "By grade", ["A", "B", "C"], G_)
table(10, "By feeling", FEELINGS, FE)
st.cell(21, 5, "Which feeling shows up on your losses? That's your pattern to work on.").font = Font(name=F, size=9, italic=True, color=MUTED)
for ws in (s, t, st):
    ws.sheet_properties.tabColor = "F6D64A" if ws is t else "1D1C1A"
wb.active = 1
wb.save(OUT)
print("saved", OUT)
