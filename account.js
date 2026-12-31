// BXTrades accounts: optional sign-in that saves each visitor's tool data
// (journal, eval tracker, calculators, Candle Clash, settings) to their own
// private row in Supabase, so it follows them to any device.
//
// How it fits together
// - Every tool still saves in the browser first (fast, works offline).
// - When someone is signed in, this file copies those saved values to the
//   `user_data` table (one row per tool key) and pulls them back on other devices.
// - The database only lets a signed-in person read or change their OWN rows.
// - Which sign-in buttons show is read live from Supabase, so turning a provider
//   on in the Supabase dashboard makes its button appear with no code change.
// - The 220 KB Supabase library only loads for people who are signed in or who
//   click "Sign in", so the site stays light for everyone else.
(function () {
  "use strict";
  if (window.BXAccount) return;

  var SB_URL = "https://slodbtbaxiibgvtggasj.supabase.co";
  var SB_KEY = "sb_publishable_Uh1EFWACwfNcZf9eVfhkZA_umjcXy_r"; // public by design
  var LIB = "/vendor/supabase-2.120.0.js";
  var CSS = "/account.css?v=6";
  var TOKEN_KEY = "sb-slodbtbaxiibgvtggasj-auth-token";
  var META_KEY = "bxt-sync-meta";

  // Everything a visitor's progress lives in. Add a key here to sync a new tool.
  var KEYS = [
    "bxt-journal-v1", "bxt-journal-settings-v1", "bxt-journal-last-v1", "bxt-journal-tests-v1",
    "bxt-eval-tracker-v1", "bxt-eval-accounts-v1", // in this order: the list is joined after the open account
    "bxt-risk-calc-v2", "bxt-risk-presets-v1", "bxt-risk-any-v1", "bxt-course-v1",
    "bxt-sim-v1", "bxt-converter-v1", "bxt-bt-v1",
    "bxt-cal",
    "bxt-candle-clash", "daily-direction-v1", "cc-nick", "cc-player-key",
    "bxt-theme", "bxt-trader-type", "bxt-tests-v1", "bxt-review-v1", "bxt-plan-v1", "bxt-cert-name", "bxt-mastery-v1", "bxt-saved-v1", "bxt-market", "bxt-streak-v1", "bxt-realdays-v1", "bxt-days-v1", "bxt-view-v1", "bxt-replay-eval-v1"
  ];
  var LABELS = {
    "bxt-journal-v1": "Backtesting journal", "bxt-eval-tracker-v1": "Eval tracker", "bxt-eval-accounts-v1": "Prop firm accounts",
    "bxt-risk-calc-v2": "Risk calculator", "bxt-sim-v1": "Eval pass simulator", "bxt-bt-v1": "Strategy backtester",
    "daily-direction-v1": "Candle Clash", "bxt-cal": "News calendar filters", "bxt-plan-v1": "Trading plan", "bxt-review-v1": "Review pile", "bxt-tests-v1": "Level tests", "bxt-mastery-v1": "Lesson mastery", "bxt-saved-v1": "Saved for later", "bxt-market": "Your market", "bxt-streak-v1": "Daily streak", "bxt-days-v1": "End of day notes", "bxt-view-v1": "Terminal layout", "bxt-replay-eval-v1": "Practice evaluations"
  };

  // Sign-in providers, in the order they show. `id` is Supabase's name for it.
  var PROVIDERS = [
    { id: "discord", name: "Discord", icon: "discord", main: true },
    { id: "google", name: "Google", icon: "google" },
    { id: "apple", name: "Apple", icon: "apple" },
    { id: "azure", name: "Microsoft", icon: "microsoft", scopes: "email" },
    { id: "x", name: "X", icon: "x" },
    { id: "twitter", name: "X (Twitter)", icon: "x", unless: "x" },
    { id: "github", name: "GitHub", icon: "github" },
    { id: "facebook", name: "Facebook", icon: "facebook" },
    { id: "linkedin_oidc", name: "LinkedIn", icon: "linkedin" },
    { id: "twitch", name: "Twitch", icon: "twitch" },
    { id: "spotify", name: "Spotify", icon: "spotify" },
    { id: "slack_oidc", name: "Slack", icon: "slack" },
    { id: "notion", name: "Notion", icon: "notion" },
    { id: "zoom", name: "Zoom", icon: "zoom" },
    { id: "gitlab", name: "GitLab", icon: "gitlab" },
    { id: "bitbucket", name: "Bitbucket", icon: "bitbucket" },
    { id: "figma", name: "Figma", icon: "figma" },
    { id: "kakao", name: "Kakao", icon: "kakaotalk" }
  ];
  var ICONS = {"discord":{"p":"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z","c":"5865F2"},"google":{"p":"M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z","c":"4285F4"},"apple":{"p":"M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701","c":"000000"},"x":{"p":"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z","c":"000000"},"github":{"p":"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12","c":"181717"},"facebook":{"p":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z","c":"0866FF"},"twitch":{"p":"M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z","c":"9146FF"},"spotify":{"p":"M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z","c":"1ED760"},"notion":{"p":"M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z","c":"000000"},"zoom":{"p":"M5.033 14.649H.743a.74.74 0 0 1-.686-.458.74.74 0 0 1 .16-.808L3.19 10.41H1.06A1.06 1.06 0 0 1 0 9.35h3.957c.301 0 .57.18.686.458a.74.74 0 0 1-.161.808L1.51 13.59h2.464c.585 0 1.06.475 1.06 1.06zM24 11.338c0-1.14-.927-2.066-2.066-2.066-.61 0-1.158.265-1.537.686a2.061 2.061 0 0 0-1.536-.686c-1.14 0-2.066.926-2.066 2.066v3.311a1.06 1.06 0 0 0 1.06-1.06v-2.251a1.004 1.004 0 0 1 2.013 0v2.251c0 .586.474 1.06 1.06 1.06v-3.311a1.004 1.004 0 0 1 2.012 0v2.251c0 .586.475 1.06 1.06 1.06zM16.265 12a2.728 2.728 0 1 1-5.457 0 2.728 2.728 0 0 1 5.457 0zm-1.06 0a1.669 1.669 0 1 0-3.338 0 1.669 1.669 0 0 0 3.338 0zm-4.82 0a2.728 2.728 0 1 1-5.458 0 2.728 2.728 0 0 1 5.457 0zm-1.06 0a1.669 1.669 0 1 0-3.338 0 1.669 1.669 0 0 0 3.338 0z","c":"0B5CFF"},"gitlab":{"p":"m23.6004 9.5927-.0337-.0862L20.3.9814a.851.851 0 0 0-.3362-.405.8748.8748 0 0 0-.9997.0539.8748.8748 0 0 0-.29.4399l-2.2055 6.748H7.5375l-2.2057-6.748a.8573.8573 0 0 0-.29-.4412.8748.8748 0 0 0-.9997-.0537.8585.8585 0 0 0-.3362.4049L.4332 9.5015l-.0325.0862a6.0657 6.0657 0 0 0 2.0119 7.0105l.0113.0087.03.0213 4.976 3.7264 2.462 1.8633 1.4995 1.1321a1.0085 1.0085 0 0 0 1.2197 0l1.4995-1.1321 2.4619-1.8633 5.006-3.7489.0125-.01a6.0682 6.0682 0 0 0 2.0094-7.003z","c":"FC6D26"},"bitbucket":{"p":"M.778 1.213a.768.768 0 00-.768.892l3.263 19.81c.084.5.515.868 1.022.873H19.95a.772.772 0 00.77-.646l3.27-20.03a.768.768 0 00-.768-.891zM14.52 15.53H9.522L8.17 8.466h7.561z","c":"0052CC"},"figma":{"p":"M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z","c":"F24E1E"},"kakaotalk":{"p":"M22.125 0H1.875C.8394 0 0 .8394 0 1.875v20.25C0 23.1606.8394 24 1.875 24h20.25C23.1606 24 24 23.1606 24 22.125V1.875C24 .8394 23.1606 0 22.125 0zM12 18.75c-.591 0-1.1697-.0413-1.7317-.1209-.5626.3965-3.813 2.6797-4.1198 2.7225 0 0-.1258.0489-.2328-.0141s-.0876-.2282-.0876-.2282c.0322-.2198.8426-3.0183.992-3.5333-2.7452-1.36-4.5701-3.7686-4.5701-6.5135C2.25 6.8168 6.6152 3.375 12 3.375s9.75 3.4418 9.75 7.6875c0 4.2457-4.3652 7.6875-9.75 7.6875zM8.0496 9.8672h-.8777v3.3417c0 .2963-.2523.5372-.5625.5372s-.5625-.2409-.5625-.5372V9.8672h-.8777c-.3044 0-.552-.2471-.552-.5508s.2477-.5508.552-.5508h2.8804c.3044 0 .552.2471.552.5508s-.2477.5508-.552.5508zm10.9879 2.9566a.558.558 0 0 1 .108.4167.5588.5588 0 0 1-.2183.371.5572.5572 0 0 1-.3383.1135.558.558 0 0 1-.4493-.2236l-1.3192-1.7479-.1952.1952v1.2273a.5635.5635 0 0 1-.5627.5628.563.563 0 0 1-.5625-.5625V9.3281c0-.3102.2523-.5625.5625-.5625s.5625.2523.5625.5625v1.209l1.5694-1.5694c.0807-.0807.1916-.1252.312-.1252.1404 0 .2814.0606.3871.1661.0985.0984.1573.2251.1654.3566.0082.1327-.036.2542-.1241.3425l-1.2818 1.2817 1.3845 1.8344zm-8.3502-3.5023c-.095-.2699-.3829-.5475-.7503-.5557-.3663.0083-.6542.2858-.749.5551l-1.3455 3.5415c-.1708.5305-.0217.7272.1333.7988a.8568.8568 0 0 0 .3576.0776c.2346 0 .4139-.0952.4678-.2481l.2787-.7297 1.7152.0001.2785.7292c.0541.1532.2335.2484.4681.2484a.8601.8601 0 0 0 .3576-.0775c.1551-.0713.3041-.2681.1329-.7999l-1.3449-3.5398zm-1.3116 2.4433l.5618-1.5961.5618 1.5961H9.3757zm5.9056 1.3836c0 .2843-.2418.5156-.5391.5156h-1.8047c-.2973 0-.5391-.2314-.5391-.5156V9.3281c0-.3102.2576-.5625.5742-.5625s.5742.2523.5742.5625v3.3047h1.1953c.2974 0 .5392.2314.5392.5156z","c":"FFCD00"}};
  function icon(name) {
    if (name === "microsoft") return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M1 1h10.5v10.5H1z"/><path fill="#7FBA00" d="M12.5 1H23v10.5H12.5z"/><path fill="#00A4EF" d="M1 12.5h10.5V23H1z"/><path fill="#FFB900" d="M12.5 12.5H23V23H12.5z"/></svg>';
    if (name === "linkedin") return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="3" fill="#0A66C2"/><path fill="#fff" d="M5.3 9.2h2.9V19H5.3zM6.8 4.6a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10.1 9.2h2.8v1.3h.1c.4-.8 1.4-1.6 2.8-1.6 3 0 3.6 2 3.6 4.6V19h-2.9v-4.9c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5v5h-2.9z"/></svg>';
    if (name === "slack") return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#E01E5A" d="M5 15.1a2.5 2.5 0 1 1-2.5-2.5H5zm1.3 0a2.5 2.5 0 0 1 5 0v6.3a2.5 2.5 0 0 1-5 0z"/><path fill="#36C5F0" d="M8.9 5a2.5 2.5 0 1 1 2.5-2.5V5zm0 1.3a2.5 2.5 0 0 1 0 5H2.5a2.5 2.5 0 0 1 0-5z"/><path fill="#2EB67D" d="M19 8.9a2.5 2.5 0 1 1 2.5 2.5H19zm-1.3 0a2.5 2.5 0 0 1-5 0V2.5a2.5 2.5 0 0 1 5 0z"/><path fill="#ECB22E" d="M15.1 19a2.5 2.5 0 1 1-2.5 2.5V19zm0-1.3a2.5 2.5 0 0 1 0-5h6.4a2.5 2.5 0 0 1 0 5z"/></svg>';
    var i = ICONS[name];
    if (!i) return "";
    var dark = /^(000000|181717)$/.test(i.c);
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path ' + (dark ? 'class="ac-ink"' : 'fill="#' + i.c + '"') + ' d="' + i.p + '"/></svg>';
  }

  // ---------- small helpers ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var rawGet = Storage.prototype.getItem, rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem;
  function lsGet(k) { try { return rawGet.call(localStorage, k); } catch (e) { return null; } }
  function lsSet(k, v) { try { rawSet.call(localStorage, k, v); } catch (e) {} }
  function lsDel(k) { try { rawRemove.call(localStorage, k); } catch (e) {} }
  function hash(s) { if (s == null) return null; var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + "." + s.length; }
  function readMeta() { try { return JSON.parse(lsGet(META_KEY)) || null; } catch (e) { return null; } }
  function writeMeta(m) { lsSet(META_KEY, JSON.stringify(m)); }
  function ago(t) { if (!t) return "not yet"; var s = Math.round((Date.now() - t) / 1000); if (s < 10) return "just now"; if (s < 60) return s + " seconds ago"; var m = Math.round(s / 60); if (m < 60) return m + (m === 1 ? " minute ago" : " minutes ago"); var h = Math.round(m / 60); return h + (h === 1 ? " hour ago" : " hours ago"); }
  function here() { return location.origin + location.pathname + location.search; }
  function loadScript(src) { return new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); }
  (function () { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = CSS; document.head.appendChild(l); })();

  // ---------- Supabase client (loaded on demand) ----------
  var client = null, clientP = null, user = null, settingsP = null;
  function getClient() {
    if (clientP) return clientP;
    clientP = (window.supabase ? Promise.resolve() : loadScript(LIB)).then(function () {
      client = window.supabase.createClient(SB_URL, SB_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: TOKEN_KEY }
      });
      client.auth.onAuthStateChange(function (ev, session) {
        var was = user && user.id;
        user = session ? session.user : null;
        if (ev === "PASSWORD_RECOVERY") { openModal("newpass"); }
        renderButton();
        if (user && user.id !== was) { onSignedIn(); }
      });
      return client.auth.getSession().then(function (r) {
        user = r.data && r.data.session ? r.data.session.user : null;
        renderButton();
        if (user) onSignedIn();
        cleanUrl();
        return client;
      });
    });
    clientP.catch(function () { clientP = null; });
    return clientP;
  }
  function settings() {
    if (settingsP) return settingsP;
    settingsP = fetch(SB_URL + "/auth/v1/settings", { headers: { apikey: SB_KEY } })
      .then(function (r) { return r.json(); })
      .catch(function () { return { external: { email: true } }; });
    return settingsP;
  }
  function cleanUrl() {
    if (/access_token=|error_description=|type=recovery/.test(location.hash) || /[?&](code|error_description)=/.test(location.search)) {
      try { history.replaceState(null, "", location.pathname + location.search.replace(/[?&](code|error|error_code|error_description)=[^&]*/g, "").replace(/^&/, "?")); } catch (e) {}
    }
  }

  // ---------- sync ----------
  var syncing = false, again = false, timer = null, lastSync = 0, lastErr = "";
  function onSignedIn() {
    var m = readMeta();
    if (!m || m.uid !== user.id) writeMeta({ uid: user.id, keys: {} });
    sync(true);
  }
  function schedule(ms) { if (!user) return; clearTimeout(timer); timer = setTimeout(function () { sync(false); }, ms == null ? 1500 : ms); }

  // Join two copies of a list of trades without losing any.
  function byId(a, b) {
    var seen = {}, out = [];
    function key(t) { return t && t.id != null ? "id:" + t.id : "j:" + JSON.stringify(t); }
    a.forEach(function (t) { var k = key(t); if (!seen[k]) { seen[k] = 1; out.push(t); } });
    b.forEach(function (t) { var k = key(t); if (!seen[k]) { seen[k] = 1; out.push(t); } });
    return out;
  }
  function merge(k, local, server) {
    try {
      var L = JSON.parse(local), S = JSON.parse(server);
      if ((k === "bxt-journal-v1" || k === "bxt-journal-tests-v1") && Array.isArray(L) && Array.isArray(S)) return JSON.stringify(byId(L, S));
      if (k === "bxt-streak-v1" && L && S && L.d && S.d) { var u = {}; [L.d, S.d].forEach(function (d) { Object.keys(d).forEach(function (x) { u[x] = 1; }); }); return JSON.stringify({ d: u }); }  // a day done on either device counts
      if (k === "bxt-replay-eval-v1" && L && S && L.open && S.open) { var oo = Object.assign({}, S.open), seen = {}; Object.keys(L.open).forEach(function (x) { if (!oo[x] || (L.open[x].at || 0) >= (oo[x].at || 0)) oo[x] = L.open[x]; });
        return JSON.stringify({ open: oo, past: (L.past || []).concat(S.past || []).filter(function (x) { var i = x.key + x.began; return seen[i] ? false : (seen[i] = true); }).sort(function (a, b) { return b.at - a.at; }).slice(0, 20) }); }
      if (k === "bxt-days-v1" && L && S && L.d && S.d) { var dd = Object.assign({}, S.d); Object.keys(L.d).forEach(function (x) { if (!dd[x] || (L.d[x].at || 0) >= (dd[x].at || 0)) dd[x] = L.d[x]; }); return JSON.stringify({ d: dd }); }  // the newer answers for each day win
      if (k === "bxt-eval-tracker-v1" && L && S && typeof L === "object" && typeof S === "object") {
        // A different account was open on each device: never mix their trades. Keep this one open, file the other in the list.
        if (L.acc && S.acc && L.acc !== S.acc) {
          var A = JSON.parse(lsGet("bxt-eval-accounts-v1") || "null"), e = A && (A.list || []).filter(function (x) { return x.id === S.acc; })[0];
          if (e) { e.T.trades = byId(e.T.trades || [], S.trades || []); lsSet("bxt-eval-accounts-v1", JSON.stringify(A)); }
          return local;
        }
        var out = JSON.parse(JSON.stringify(L.account ? L : S));
        if (!out.acc && (L.acc || S.acc)) out.acc = L.acc || S.acc;
        out.trades = byId(L.trades || [], S.trades || []);
        return JSON.stringify(out);
      }
      if (k === "bxt-eval-accounts-v1" && L && S && Array.isArray(L.list) && Array.isArray(S.list)) {
        var J = { on: L.on, list: byId(L.list, S.list), money: byId(L.money || [], S.money || []), gone: Object.assign({}, S.gone, L.gone) };
        J.list.forEach(function (x) { var o = S.list.filter(function (y) { return y.id === x.id; })[0]; if (o && o !== x && x.T && o.T) x.T.trades = byId(x.T.trades || [], o.T.trades || []); });
        J.list = J.list.filter(function (x) { return !J.gone[x.id]; }); J.money = J.money.filter(function (x) { return !J.gone[x.id] && !J.gone[x.acc]; });
        // the open account may have gained trades from the other device too
        var O = JSON.parse(lsGet("bxt-eval-tracker-v1") || "null"), mine = O && J.list.filter(function (x) { return x.id === O.acc; })[0];
        if (mine) { O.trades = byId(O.trades || [], mine.T.trades || []); mine.T = JSON.parse(JSON.stringify(O)); lsSet("bxt-eval-tracker-v1", JSON.stringify(O)); }
        return JSON.stringify(J);
      }
    } catch (e) {}
    return null;
  }

  function sync(first) {
    if (!user || !client) return Promise.resolve();
    if (syncing) { again = true; return Promise.resolve(); }
    syncing = true; setStatus("Saving…");
    var meta = readMeta() || { uid: user.id, keys: {} }, pulled = [];
    return client.from("user_data").select("key,data,updated_at").then(function (res) {
      if (res.error) throw res.error;
      var rows = {}; (res.data || []).forEach(function (r) { rows[r.key] = r; });
      var ups = [], dels = [];
      KEYS.forEach(function (k) {
        var local = lsGet(k), m = meta.keys[k], row = rows[k];
        var server = row && row.data ? row.data.v : null;
        if (local == null && !row) return;
        if (row && local === server) { meta.keys[k] = { h: hash(local), t: row.updated_at }; return; }
        var localChanged = hash(local) !== (m ? m.h : null);
        var serverChanged = !!row && (!m || m.t !== row.updated_at);
        if (!row) { ups.push(k); return; }
        if (local == null) {
          if (m && m.h != null && !serverChanged) dels.push(k); // removed on this device on purpose
          else { lsSet(k, server); pulled.push(k); meta.keys[k] = { h: hash(server), t: row.updated_at }; }
          return;
        }
        if (localChanged && !serverChanged) { ups.push(k); return; }
        if (!localChanged && serverChanged) { lsSet(k, server); pulled.push(k); meta.keys[k] = { h: hash(server), t: row.updated_at }; return; }
        // Changed in both places (often: used on two devices before signing in).
        var mixed = merge(k, local, server);
        if (mixed != null) { lsSet(k, mixed); if (mixed !== local) pulled.push(k); ups.push(k); return; }
        if (/^bxt-journal|^bxt-eval|^daily-direction|^bxt-candle/.test(k)) lsSet(k + ".device-copy", local); // keep this device's copy, just in case
        lsSet(k, server); pulled.push(k); meta.keys[k] = { h: hash(server), t: row.updated_at };
      });
      var now = new Date().toISOString();
      var payload = ups.map(function (k) { return { user_id: user.id, key: k, data: { v: lsGet(k) }, updated_at: now }; });
      var jobs = [];
      if (payload.length) jobs.push(client.from("user_data").upsert(payload, { onConflict: "user_id,key" }).select("key,updated_at").then(function (r) {
        if (r.error) throw r.error;
        (r.data || []).forEach(function (x) { meta.keys[x.key] = { h: hash(lsGet(x.key)), t: x.updated_at }; });
      }));
      if (dels.length) jobs.push(client.from("user_data").delete().in("key", dels).then(function (r) {
        if (r.error) throw r.error; dels.forEach(function (k) { delete meta.keys[k]; });
      }));
      return Promise.all(jobs);
    }).then(function () {
      meta.uid = user.id; writeMeta(meta); lastSync = Date.now(); lastErr = ""; setStatus("");
      // Show what came down from the account: tools read their data when the page opens.
      if (pulled.length && window.BXSynced) window.BXSynced(pulled); // this page can redraw itself
      else if (pulled.length) {
        var g = 0; try { g = +sessionStorage.getItem("bxt-sync-reload") || 0; } catch (e) {}
        if (Date.now() - g > 15000) { try { sessionStorage.setItem("bxt-sync-reload", Date.now()); } catch (e) {} location.reload(); return; }
      }
      if (first) toast("Signed in. Your progress now saves to your account.");
    }).catch(function (e) {
      lastErr = (e && e.message) || "Couldn't reach your account"; setStatus("offline");
    }).then(function () {
      syncing = false; renderMenu();
      if (again) { again = false; schedule(500); }
    });
  }
  // Notice saves from any tool straight away.
  Storage.prototype.setItem = function (k, v) { rawSet.call(this, k, v); if (this === localStorage && user && KEYS.indexOf(k) > -1) schedule(); };
  Storage.prototype.removeItem = function (k) { rawRemove.call(this, k); if (this === localStorage && user && KEYS.indexOf(k) > -1) schedule(); };
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && user && Date.now() - lastSync > 30000) schedule(0); else if (document.visibilityState === "hidden" && user) sync(false); });
  window.addEventListener("storage", function (e) { if (user && KEYS.indexOf(e.key) > -1) schedule(); });

  // ---------- top bar button + menu ----------
  var btn, menu, statusText = "";
  function setStatus(s) { statusText = s; if (btn) btn.classList.toggle("ac-busy", s === "Saving…"); renderMenu(); }
  function displayName() {
    if (!user) return "";
    var m = user.user_metadata || {};
    return m.full_name || m.name || m.user_name || m.preferred_username || (user.email || "").split("@")[0] || user.phone || "Trader";
  }
  function providerName() {
    var p = (user && user.app_metadata && user.app_metadata.provider) || "email";
    var f = PROVIDERS.filter(function (x) { return x.id === p; })[0];
    return f ? f.name : p === "phone" ? "phone" : "email";
  }
  function mountButton() {
    var bar = $(".topbar .bar"); if (!bar || $(".ac-btn")) return;
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "ac-btn"; btn.setAttribute("aria-haspopup", "true");
    btn.addEventListener("click", function (e) { e.stopPropagation(); if (user) toggleMenu(); else openModal("signin"); });
    var theme = $(".theme-btn", bar);
    bar.insertBefore(btn, theme || null);
    menu = document.createElement("div"); menu.className = "ac-menu"; menu.hidden = true;
    bar.appendChild(menu);
    document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { menu.hidden = true; } });
    renderButton();
  }
  function renderButton() {
    if (!btn) return;
    if (!user) { btn.innerHTML = '<span class="ac-txt">Sign in</span>'; btn.setAttribute("aria-label", "Sign in to save your progress"); btn.classList.remove("ac-in"); return; }
    var m = user.user_metadata || {}, n = displayName();
    var pic = m.avatar_url || m.picture;
    btn.classList.add("ac-in");
    btn.setAttribute("aria-label", "Your account: " + n);
    btn.innerHTML = (pic ? '<img src="' + esc(pic) + '" alt="" referrerpolicy="no-referrer">' : '<span class="ac-ini">' + esc(n.charAt(0).toUpperCase()) + "</span>") + '<span class="ac-dot" aria-hidden="true"></span>';
    renderMenu();
  }
  function toggleMenu() { menu.hidden = !menu.hidden; if (!menu.hidden) renderMenu(); }
  function renderMenu() {
    if (!menu || !user || menu.hidden) return;
    var saved = KEYS.filter(function (k) { return lsGet(k) != null && LABELS[k]; }).map(function (k) { return LABELS[k]; });
    menu.innerHTML =
      '<p class="ac-who"><b>' + esc(displayName()) + "</b><span>" + esc(user.email || user.phone || "") + " · via " + esc(providerName()) + "</span></p>" +
      '<p class="ac-state">' + (lastErr ? "⚠ Not saved yet: you look offline. It will save when you're back online."
        : statusText === "Saving…" ? "Saving to your account…" : "✓ Saved to your account " + ago(lastSync)) + "</p>" +
      (saved.length ? '<p class="ac-what">Saving: ' + esc(saved.join(", ")) + "</p>" : '<p class="ac-what">Use any tool and it saves here automatically.</p>') +
      '<div class="ac-acts"><button type="button" data-a="sync">Sync now</button><button type="button" data-a="export">Download my data</button></div>' +
      '<div class="ac-acts"><button type="button" data-a="out">Sign out</button><button type="button" data-a="outclear">Sign out and clear this device</button></div>' +
      '<button type="button" class="ac-del" data-a="delete">Delete my account</button>';
    menu.querySelectorAll("[data-a]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); act(b.getAttribute("data-a")); }; });
  }
  function act(a) {
    if (a === "sync") { lastErr = ""; sync(false); }
    if (a === "export") {
      var out = { exported: new Date().toISOString(), account: user.email || user.id, data: {} };
      KEYS.forEach(function (k) { var v = lsGet(k); if (v != null) { try { out.data[k] = JSON.parse(v); } catch (e) { out.data[k] = v; } } });
      var a2 = document.createElement("a");
      a2.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
      a2.download = "bxtrades-my-data.json"; document.body.appendChild(a2); a2.click(); a2.remove();
    }
    if (a === "out" || a === "outclear") signOut(a === "outclear");
    if (a === "delete") {
      if (!confirm("Delete your BXTrades account?\n\nThis permanently removes your account and everything saved to it. The copy on this device stays unless you clear it.")) return;
      client.rpc("delete_my_account").then(function (r) {
        if (r.error) { alert("Couldn't delete your account: " + r.error.message); return; }
        signOut(confirm("Account deleted. Also clear your saved data from this device?"), "Your account has been deleted.");
      });
    }
  }
  function signOut(clear, msg) {
    var go = function () {
      if (clear) KEYS.forEach(function (k) { if (k !== "bxt-theme") lsDel(k); });
      lsDel(META_KEY); lsDel(TOKEN_KEY); user = null; if (menu) menu.hidden = true; renderButton();
      if (clear) location.reload(); else toast(msg || "Signed out. Your data is still saved in your account.");
    };
    (client ? sync(false).then(function () { return client.auth.signOut({ scope: "local" }); }) : Promise.resolve()).then(go, go);
  }

  // ---------- sign-in window ----------
  var modal;
  function openModal(view) {
    getClient().catch(function () {});
    settings().then(function (s) { buildModal(s, view || "signin"); });
  }
  function closeModal() { if (modal) { modal.remove(); modal = null; document.body.classList.remove("ac-lock"); if (btn) btn.focus(); } }
  function buildModal(s, view) {
    closeModal();
    var ext = (s && s.external) || {};
    modal = document.createElement("div"); modal.className = "ac-modal";
    modal.innerHTML = '<div class="ac-back" data-x></div><div class="ac-box" role="dialog" aria-modal="true" aria-labelledby="ac-h"><button type="button" class="ac-close" data-x aria-label="Close">×</button><div class="ac-body"></div></div>';
    document.body.appendChild(modal); document.body.classList.add("ac-lock");
    modal.querySelectorAll("[data-x]").forEach(function (x) { x.onclick = closeModal; });
    modal.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
    var body = $(".ac-body", modal);

    if (view === "newpass") {
      body.innerHTML = '<h2 id="ac-h">Choose a new password</h2><form class="ac-form" data-f="newpass"><label>New password<input type="password" name="p" minlength="8" autocomplete="new-password" required></label><button class="ac-go" type="submit">Save password</button><p class="ac-msg" role="status"></p></form>';
      wireForms(body); $("input", body).focus(); return;
    }

    var shown = PROVIDERS.filter(function (p) { return ext[p.id] && !(p.unless && ext[p.unless]); });
    var main = shown.filter(function (p) { return p.main; }), rest = shown.filter(function (p) { return !p.main; });
    var tabs = [];
    if (ext.email !== false) { tabs.push(["link", "Email link"]); tabs.push(["pass", "Password"]); }
    if (ext.phone) tabs.push(["phone", "Phone"]);

    body.innerHTML =
      '<h2 id="ac-h">Save your progress</h2>' +
      '<p class="ac-sub">Sign in and your journal, course progress and tool settings follow you to any device. Free, and every tool still works without an account.</p>' +
      (main.length ? '<div class="ac-main">' + main.map(pbtn).join("") + "</div>" : "") +
      (rest.length ? '<div class="ac-grid">' + rest.map(pbtn).join("") + "</div>" : "") +
      (tabs.length ? (shown.length ? '<p class="ac-or"><span>or use your email</span></p>' : "") +
        '<div class="ac-tabs" role="tablist">' + tabs.map(function (t, i) { return '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + (i === 0) + '">' + t[1] + "</button>"; }).join("") + "</div>" +
        '<form class="ac-form" data-f="link"><label>Email<input type="email" name="e" autocomplete="email" required placeholder="you@example.com"></label><button class="ac-go" type="submit">Email me a sign-in link</button><p class="ac-hint">No password needed. We\'ll email you a link: open it on this device to sign in.</p><p class="ac-msg" role="status"></p></form>' +
        '<form class="ac-form" data-f="pass" hidden><label>Email<input type="email" name="e" autocomplete="email" required></label><label>Password<input type="password" name="p" minlength="8" autocomplete="current-password" required></label><div class="ac-two"><button class="ac-go" type="submit" data-m="in">Sign in</button><button class="ac-go ac-alt" type="submit" data-m="up">Create account</button></div><button type="button" class="ac-link" data-forgot>Forgot password?</button><p class="ac-msg" role="status"></p></form>' +
        '<form class="ac-form" data-f="phone" hidden><label>Mobile number<input type="tel" name="ph" autocomplete="tel" required placeholder="+44 7700 900123"></label><label class="ac-code" hidden>6-digit code<input type="text" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label><button class="ac-go" type="submit">Text me a code</button><p class="ac-msg" role="status"></p></form>'
        : "") +
      '<p class="ac-small">By signing in you agree to the <a href="/terms">terms</a>. See the <a href="/privacy">privacy page</a> for what is saved. You can download or delete everything any time.</p>';

    body.querySelectorAll("[data-p]").forEach(function (b) {
      b.onclick = function () {
        var p = PROVIDERS.filter(function (x) { return x.id === b.getAttribute("data-p"); })[0];
        b.disabled = true; b.classList.add("ac-wait");
        getClient().then(function (c) {
          return c.auth.signInWithOAuth({ provider: p.id, options: { redirectTo: here(), scopes: p.scopes } });
        }).then(function (r) { if (r && r.error) throw r.error; }).catch(function (e) {
          b.disabled = false; b.classList.remove("ac-wait"); say(body, "Couldn't open " + p.name + ": " + ((e && e.message) || "try again"));
        });
      };
    });
    body.querySelectorAll("[data-t]").forEach(function (t) {
      t.onclick = function () {
        body.querySelectorAll("[data-t]").forEach(function (x) { x.setAttribute("aria-selected", x === t); });
        body.querySelectorAll("form[data-f]").forEach(function (f) { f.hidden = f.getAttribute("data-f") !== t.getAttribute("data-t"); });
      };
    });
    wireForms(body);
    var first = $(".ac-main button, .ac-grid button, input", body); if (first) first.focus();
  }
  function pbtn(p) { return '<button type="button" class="ac-p' + (p.main ? " ac-p-main" : "") + '" data-p="' + p.id + '">' + icon(p.icon) + "<span>" + (p.main ? "Continue with " : "") + esc(p.name) + "</span></button>"; }
  function say(scope, text, good) { var m = scope.querySelector("form:not([hidden]) .ac-msg") || scope.querySelector(".ac-msg"); if (m) { m.textContent = text; m.className = "ac-msg" + (good ? " ac-good" : " ac-bad"); } }
  function nice(e) {
    var m = (e && e.message) || "Something went wrong, try again.";
    if (/rate limit|too many/i.test(m)) return "Too many emails sent just now. Please try again in a little while, or sign in with one of the buttons above.";
    if (/Invalid login/i.test(m)) return "That email and password don't match. Try again, or use \"Forgot password?\"";
    if (/already registered/i.test(m)) return "There's already an account with that email. Press \"Sign in\" instead.";
    return m;
  }
  function wireForms(body) {
    body.querySelectorAll("form[data-f]").forEach(function (f) {
      var mode = "in";
      f.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { mode = b.getAttribute("data-m"); }; });
      var fg = $("[data-forgot]", f);
      if (fg) fg.onclick = function () {
        var e = f.e.value.trim(); if (!e) { say(body, "Type your email first, then press \"Forgot password?\""); f.e.focus(); return; }
        getClient().then(function (c) { return c.auth.resetPasswordForEmail(e, { redirectTo: here() }); })
          .then(function (r) { if (r.error) throw r.error; say(body, "Check your inbox for a link to reset your password.", true); })
          .catch(function (err) { say(body, nice(err)); });
      };
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var kind = f.getAttribute("data-f"), go = $(".ac-go", f);
        f.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        var done = function () { f.querySelectorAll("button").forEach(function (b) { b.disabled = false; }); };
        getClient().then(function (c) {
          if (kind === "link") return c.auth.signInWithOtp({ email: f.e.value.trim(), options: { emailRedirectTo: here() } }).then(function (r) {
            if (r.error) throw r.error; say(body, "Sent! Check your inbox (and spam) for the sign-in link.", true);
          });
          if (kind === "pass" && mode === "up") return c.auth.signUp({ email: f.e.value.trim(), password: f.p.value, options: { emailRedirectTo: here() } }).then(function (r) {
            if (r.error) throw r.error;
            if (r.data && r.data.session) closeModal(); else say(body, "Nearly there: check your inbox and click the link to confirm your email.", true);
          });
          if (kind === "pass") return c.auth.signInWithPassword({ email: f.e.value.trim(), password: f.p.value }).then(function (r) { if (r.error) throw r.error; closeModal(); });
          if (kind === "newpass") return c.auth.updateUser({ password: f.p.value }).then(function (r) { if (r.error) throw r.error; closeModal(); toast("Password updated."); });
          if (kind === "phone") {
            var codeBox = $(".ac-code", f);
            if (codeBox.hidden) return c.auth.signInWithOtp({ phone: f.ph.value.replace(/\s+/g, "") }).then(function (r) {
              if (r.error) throw r.error; codeBox.hidden = false; go.textContent = "Sign in"; f.c.focus(); say(body, "Code sent by text.", true);
            });
            return c.auth.verifyOtp({ phone: f.ph.value.replace(/\s+/g, ""), token: f.c.value.trim(), type: "sms" }).then(function (r) { if (r.error) throw r.error; closeModal(); });
          }
        }).catch(function (err) { say(body, nice(err)); }).then(done);
      };
    });
  }

  // ---------- little messages ----------
  function toast(text) {
    var t = document.createElement("div"); t.className = "ac-toast"; t.setAttribute("role", "status"); t.textContent = text;
    document.body.appendChild(t); setTimeout(function () { t.classList.add("ac-show"); }, 20);
    setTimeout(function () { t.classList.remove("ac-show"); setTimeout(function () { t.remove(); }, 400); }, 4200);
  }
  // A gentle nudge on tool pages for people with unsaved progress.
  function nudge() {
    if (user || lsGet("bxt-ac-nudge") === "x") return;
    // Pages can ask it to wait (Candle Clash holds it until you've seen your result)
    if (document.body.dataset.hold || document.body.classList.contains("hold-nudge")) { setTimeout(nudge, 5000); return; }
    var has = KEYS.some(function (k) { return LABELS[k] && k !== "bxt-cal" && lsGet(k) != null && lsGet(k).length > 40; });
    if (!has) return;
    var n = document.createElement("div"); n.className = "ac-nudge"; n.setAttribute("role", "region"); n.setAttribute("aria-label", "Save your progress");
    n.innerHTML = '<p><b>Your progress only lives on this device.</b> Sign in to keep it safe and use it on your phone too.</p><div><button type="button" class="ac-go" data-s>Sign in to save</button><button type="button" class="ac-link" data-n>Not now</button></div>';
    document.body.appendChild(n);
    $("[data-s]", n).onclick = function () { n.remove(); openModal("signin"); };
    $("[data-n]", n).onclick = function () { n.remove(); lsSet("bxt-ac-nudge", "x"); };
  }

  // A one-time hint under the Sign in button saying what an account is for.
  // Shows once, from the second page a visitor opens, only once they have some progress to save, and fades after 9 seconds.
  function hint() {
    if (user || !btn || lsGet("bxt-ac-hint") === "x") return;
    var seen = +(lsGet("bxt-ac-views") || 0) + 1; lsSet("bxt-ac-views", String(seen));
    if (seen < 2) return;
    // Only worth saying once there's something to save (spring clean, Dec 2026): brand-new visitors see a calm page
    try { if (!window.BXXP || BXXP.compute().xp === 0) return; } catch (e) { return; }
    var h = document.createElement("div"); h.className = "ac-hint-pop"; h.setAttribute("role", "status");
    h.innerHTML = '<b>Free account</b>Saves your journal and course progress, so they\'re on your phone and computer.<button type="button" aria-label="Close">×</button>';
    document.body.appendChild(h);
    function place() { var r = btn.getBoundingClientRect(); h.style.top = (r.bottom + window.scrollY + 10) + "px"; h.style.left = Math.max(12, Math.min(window.innerWidth - h.offsetWidth - 12, r.left + r.width / 2 - h.offsetWidth / 2)) + "px"; h.style.setProperty("--ax", (r.left + r.width / 2 - parseFloat(h.style.left)) + "px"); }
    place(); lsSet("bxt-ac-hint", "x");
    setTimeout(function () { h.classList.add("ac-show"); }, 30);
    function bye() { h.classList.remove("ac-show"); setTimeout(function () { h.remove(); }, 300); window.removeEventListener("resize", place); }
    $("button", h).onclick = bye; btn.addEventListener("click", bye, { once: true });
    window.addEventListener("resize", place);
    setTimeout(bye, 9000);
  }

  // ---------- start ----------
  function start() {
    mountButton();
    var returning = /access_token=|error_description=|type=recovery/.test(location.hash) || /[?&](code|error_description)=/.test(location.search);
    if (lsGet(TOKEN_KEY) || returning) {
      getClient().then(function () {
        if (/error_description=/.test(location.hash + location.search) && !user) { var m = decodeURIComponent(((location.hash + location.search).match(/error_description=([^&]*)/) || [])[1] || "").replace(/\+/g, " "); toast("Sign-in didn't finish: " + m); }
      }, function () {});
    } else if (/^\/(journal|tracker|prop-calculator|simulator|clash|learn\/[a-z-]+)(\.html)?$/.test(location.pathname)) {
      setTimeout(nudge, 4000);
    } else if (!/^\/terminal/.test(location.pathname)) setTimeout(hint, 1500);
  }
  window.BXAccount = { open: function () { openModal("signin"); }, sync: function () { return sync(false); }, keys: KEYS };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

// Show / hide password: adds an eye button to every password box the sign-in popup draws.
(function () {
  function eye(inp) {
    if (inp.dataset.eye) return; inp.dataset.eye = "1";
    var b = document.createElement("button");
    b.type = "button"; b.className = "ac-eye"; b.textContent = "Show"; b.setAttribute("aria-label", "Show password");
    b.addEventListener("click", function () {
      var show = inp.type === "password"; inp.type = show ? "text" : "password";
      b.textContent = show ? "Hide" : "Show"; b.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
    var wrap = document.createElement("span"); wrap.className = "ac-pw";
    inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp); wrap.appendChild(b);
  }
  function scan() { document.querySelectorAll('input[type="password"]').forEach(eye); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
