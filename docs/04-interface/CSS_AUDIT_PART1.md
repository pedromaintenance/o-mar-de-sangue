# Auditoria CSS — primeiras oito folhas
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Contagens lexicais, não análise de estilos computados.

## style.css
Linhas: 82; ocorrências !important: 4.

Media queries:
- (max-width:420px)
- (orientation:landscape)
- (pointer:coarse)

Variáveis: .

Amostra de seletores:
```css
body.port-ui-open #landscape-tip{display:none!important}
#game-container, #game-container canvas, body:not(.port-ui-open) { touch-action: none; }
```

## PortUI.css
Linhas: 432; ocorrências !important: 9.

Media queries:
- (max-width:1150px)
- (max-width:780px)
- (max-width:410px)
- (prefers-reduced-motion:reduce)
- (max-width:780px)
- (max-width:410px)
- (max-width:640px)
- (max-width:410px)
- (max-width:700px)
- (max-width:860px)

Variáveis: --port-ink, --port-deep, --port-panel, --port-plank, --port-brass, --port-gold, --port-fog, --port-muted, --port-red, --port-line, --primary.

Amostra de seletores:
```css
body.port-ui-open #game-container{visibility:hidden;pointer-events:none}
body.port-ui-open{overflow:hidden}
.port-ui,.port-ui *{box-sizing:border-box}
.port-ui{position:fixed;inset:0;z-index:2000;overflow-y:auto;overflow-x:hidden;
.port-ui button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.port-ui button:focus-visible{outline:3px solid #ffe2a1;outline-offset:3px;z-index:2}
.port-ui button:disabled{cursor:not-allowed;opacity:.47;filter:grayscale(.6)}
.port-background,.port-background>span{position:fixed;inset:0;pointer-events:none}
.port-background{z-index:-1;background:
.port-background__moon{width:min(57vw,650px);height:min(57vw,650px);
.port-background__sea{top:34%;opacity:.69;background:
.port-background__vignette{box-shadow:inset 0 0 190px 72px #05070dcc}
.port-container{width:min(1460px,100%);min-height:100vh;min-height:100dvh;margin:auto;
.port-top{display:flex;align-items:center;justify-content:space-between;gap:18px;
.port-top:after{content:"";position:absolute;bottom:-3px;left:0;width:180px;height:3px;
.port-top__brand{display:flex;align-items:center;gap:13px}
.port-top__sigil{width:47px;height:47px;display:grid;place-items:center;font-size:30px;
.port-top__brand>div{display:grid;gap:1px}
.port-eyebrow{font-family:Georgia,serif;font-size:11px;letter-spacing:.23em;
.port-top__title{font-family:Georgia,serif;color:#f0d4a4;font-size:clamp(17px,2vw,25px);font-weight:700;
.port-top__right{display:flex;align-items:center;gap:18px}
.port-top__tag{font-size:10px;font-weight:700;color:#a5adb3;letter-spacing:.21em}
.port-top__coins{font-size:13px;color:var(--port-gold);font-weight:800;letter-spacing:.09em;white-space:nowrap}
.port-top__coins span{font-size:19px;color:#e7ae66}
.port-mini{padding:10px 13px;background:#22232bd6;color:#ebc998;border:1px solid #9f794b;
```

## PortThemeAbyss.css
Linhas: 380; ocorrências !important: 2.

Media queries:
- (max-width:1150px)
- (max-width:780px)
- (max-width:410px)
- (prefers-reduced-motion:reduce)

Variáveis: --port-ink, --port-deep, --port-panel, --port-plank, --port-brass, --port-gold, --port-fog, --port-muted, --port-red, --port-line.

Amostra de seletores:
```css
.theme-mare-negra .port-ui{
.theme-mare-negra .port-background{
.theme-mare-negra .port-background__moon{
.theme-mare-negra .port-background__sea{
.theme-mare-negra .port-background__vignette{
.theme-mare-negra .port-container{
.theme-mare-negra .port-top{
.theme-mare-negra .port-top:after{
.theme-mare-negra .port-top__sigil{
.theme-mare-negra .port-eyebrow{
.theme-mare-negra .port-top__title{
.theme-mare-negra .port-top__tag{color:#7d8583}
.theme-mare-negra .port-top__coins{color:#e1c49b}
.theme-mare-negra .port-top__coins span{color:#a24f46}
.theme-mare-negra .port-mini{
.theme-mare-negra .port-mini:hover{background:#302322;color:#f0d3ab}
.theme-mare-negra .port-hero{
.theme-mare-negra .port-hero::before{
.theme-mare-negra .port-hero::after{
.theme-mare-negra .port-hero__haze{
.theme-mare-negra .port-hero__copy{
.theme-mare-negra .port-hero h1{
.theme-mare-negra .port-hero h1 em{
.theme-mare-negra .port-hero p{color:#c3beb6;font-size:clamp(14px,1.5vw,18px)}
.theme-mare-negra .port-hero__ship{
```

## PortMobileCompact.css
Linhas: 285; ocorrências !important: 6.

Media queries:
- (max-width:780px), (hover:none) and (pointer:coarse) and (max-width:1024px)
- (max-width:420px)
- (hover:none) and (pointer:coarse) and (orientation:landscape) and (max-width:1024px)

Variáveis: .

Amostra de seletores:
```css
  .port-ui {
  .port-ui .port-container {
  .port-ui .port-layout {gap:9px}
  .port-ui .port-layout--home {grid-template-columns:minmax(0,1fr)}
  .port-ui .port-aside {display:none}
  .port-ui .port-center {gap:8px}
  .port-ui .port-top {
  .port-ui .port-top__brand {gap:7px;min-width:0}
  .port-ui .port-top__brand>div {min-width:0}
  .port-ui .port-top__sigil {width:30px;height:30px;flex:none;font-size:18px}
  .port-ui .port-top__title {
  .port-ui .port-eyebrow {font-size:8px;letter-spacing:.09em;line-height:1.25}
  .port-ui .port-top__right {gap:5px;flex-shrink:0}
  .port-ui .port-top__coins {font-size:10px;letter-spacing:0}
  .port-ui .port-top__coins span {font-size:12px}
  .port-ui .port-mini {
  .theme-mare-negra .port-hero {
  .theme-mare-negra .port-hero__copy {margin-left:15px;width:65%}
  .theme-mare-negra .port-hero h1 {
  .theme-mare-negra .port-hero p {font-size:11px;line-height:1.3}
  .theme-mare-negra .port-hero__ship {
  .port-ui .port-section-label {font-size:9px;padding:2px 4px;gap:8px}
  .port-ui .port-section-label span:last-child {font-size:12px}
  .port-ui .port-actions {gap:6px;grid-template-columns:repeat(2,minmax(0,1fr))}
  .theme-mare-negra .port-choice {
```

## PortViewportFit.css
Linhas: 164; ocorrências !important: 4.

Media queries:
- (min-width:781px) and (pointer:fine)
- (max-width:780px), (hover:none) and (pointer:coarse) and (max-width:1024px)
- (max-width:420px)
- (max-height:700px) and (max-width:780px),
       (max-height:700px) and (hover:none) and (pointer:coarse) and (max-width:1024px)
- (hover:none) and (pointer:coarse) and (orientation:landscape) and (max-width:1024px)

Variáveis: .

Amostra de seletores:
```css
.port-tools{display:contents}
.port-tools__toggle{display:none}
.port-tools__panel{display:contents}
.port-tools__panel[hidden]{display:none!important}
 .port-ui .port-container{padding-top:13px;gap:12px;padding-bottom:9px}
 .port-ui .port-top{padding-bottom:12px}
 .port-ui .port-layout{gap:15px}
 .port-ui .port-center{gap:10px}
 .port-ui .port-hero,.theme-mare-negra .port-hero{height:clamp(210px,28vh,270px)}
 .port-ui .port-hero h1,.theme-mare-negra .port-hero h1{font-size:clamp(39px,4.7vw,68px);margin:5px 0 9px}
 .port-ui .port-actions{gap:8px}
 .port-ui .port-actions .port-choice--contract{grid-column:auto}
 .port-ui .port-actions [data-action="council"] .port-choice__copy strong{
 .port-ui .port-actions .port-choice,.theme-mare-negra .port-actions .port-choice{min-height:68px;padding:9px 30px 9px 11px;gap:10px}
 .port-ui .port-choice__icon{flex-basis:38px;height:38px;font-size:20px}
 .port-ui .port-statbar>div{padding:8px 5px}
 .port-ui .port-statbar strong{font-size:22px}
 .port-ui .port-bottom__actions{gap:5px}
 .port-ui .port-page{gap:13px;padding-bottom:10px}
 .port-ui .port-page__header{padding:15px 20px}
 .port-ui .port-page h1{font-size:clamp(28px,3vw,42px)}
 .port-ui .port-upgrades{gap:11px}
 .port-ui .port-upgrade{padding:14px;min-height:158px}
 .port-ui .port-upgrade__symbol{width:50px;height:50px;font-size:26px}
 .port-ui .port-upgrade h2{font-size:20px}
```

## PortSettings.css
Linhas: 67; ocorrências !important: 2.

Media queries:
- (max-width:780px), (hover:none) and (pointer:coarse) and (max-width:1024px)
- (max-width:360px)

Variáveis: .

Amostra de seletores:
```css
.port-ui .port-top__right{gap:9px}
.port-ui .port-top__right .port-mini--settings{font-weight:800;white-space:nowrap}
.port-ui .port-footer--quiet{justify-content:center;gap:25px;min-height:26px;opacity:.72}
.port-ui .port-bottom--quiet{min-height:22px;justify-content:center;font-size:10px;text-align:center;letter-spacing:.14em}
.port-ui .port-settings{width:min(940px,100%);gap:12px}
.port-ui .port-settings__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.port-ui .port-settings__card{
.port-ui .port-settings__heading{border-bottom:1px solid rgba(172,125,79,.32);padding-bottom:9px}
.port-ui .port-settings__heading h2{font:700 23px/1.1 Georgia,serif;color:#edcf99;letter-spacing:.055em;margin:0}
.port-ui .port-settings__heading p{font-size:12px;line-height:1.4;color:#c2b6a6;margin:6px 0 0}
.port-ui .port-settings .port-sound{display:grid;grid-template-columns:1fr;gap:8px;justify-items:start}
.port-ui .port-settings .port-sound__group{display:flex;gap:7px;justify-content:space-between;width:100%;max-width:380px;flex:initial}
.port-ui .port-settings .port-sound__group .port-sound__label{flex:1;text-align:left}
.port-ui .port-settings .port-sound button{min-height:44px;min-width:44px;padding:6px 9px}
.port-ui .port-settings .port-sound__volume{min-width:42px;font-size:13px}
.port-ui .port-settings .port-sound small{font-size:11px;line-height:1.4;max-width:100%;text-align:left}
.port-ui .port-settings__buttons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.port-ui .port-settings__button{
.port-ui .port-settings__button:hover,.port-ui .port-settings__button:focus-visible{
.port-ui .port-settings__button strong{font:700 12px/1.2 Georgia,serif;letter-spacing:.035em}
.port-ui .port-settings__button small{color:#c4b8ab;font-size:10px;line-height:1.3}
.port-ui .port-settings__button:disabled{opacity:.5;cursor:not-allowed}
.port-ui .port-settings__note{color:#b3a697;font-size:11px;line-height:1.4}
.port-ui .port-settings__danger{margin-top:12px;padding-top:12px;border-top:1px solid rgba(176,67,66,.44)}
.port-ui .port-settings__danger .port-settings__button{width:100%;border-color:rgba(204,90,91,.75);background:rgba(68,22,29,.63)}
```

## PortContractsV115.css
Linhas: 92; ocorrências !important: 0.

Media queries:
- (max-width:780px),(hover:none) and (pointer:coarse) and (max-width:1024px)

Variáveis: --contract-accent.

Amostra de seletores:
```css
.port-ui .port-contracts{width:min(1130px,100%);max-width:1130px;gap:14px}
.port-ui .port-contracts__intro{
.port-ui .port-contracts__intro:after{
.port-ui .port-contracts__intro h1{
.port-ui .port-contracts__intro>p{
.port-ui .port-contracts__rules{
.port-ui .port-contracts__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.port-ui .port-contract-card{
.port-ui .port-contract-card::before{
.port-ui .port-contract-card--rescue{--contract-accent:#dfb873}
.port-ui .port-contract-card--smuggle{--contract-accent:#9477b8}
.port-ui .port-contract-card--hunt{--contract-accent:#b95352}
.port-ui .port-contract-card--commission{--contract-accent:#74b0aa}
.port-ui .port-contract-card__top{display:flex;align-items:start;gap:13px;min-height:54px}
.port-ui .port-contract-card__icon{
.port-ui .port-contract-card__file{color:var(--contract-accent);font:700 10px/1.2 Georgia,serif;letter-spacing:.1em}
.port-ui .port-contract-card h2{
.port-ui .port-contract-card__pitch{color:#c9c6c0;font:14px/1.45 Georgia,serif;margin:0;min-height:58px}
.port-ui .port-contract-card__terms{
.port-ui .port-contract-card__terms>div{padding:10px 9px;display:grid;gap:4px;background:#161e23}
.port-ui .port-contract-card__terms span{font:700 9px Georgia,serif;letter-spacing:.06em;color:#aeb0ae}
.port-ui .port-contract-card__terms strong{font:700 14px/1.2 Georgia,serif;color:#f2d29f}
.port-ui .port-contract-card__ledger{
.port-ui .port-contract-card__ledger strong{color:#e6c6a0}
.port-ui .port-contract-card .port-choice{width:100%;max-width:none;min-height:62px}
```

## PortMobileReadability.css
Linhas: 198; ocorrências !important: 0.

Media queries:
- (max-width:780px), (hover:none) and (pointer:coarse) and (max-width:1024px)
- (hover:none) and (pointer:coarse) and (orientation:landscape) and (max-width:1024px)
- (max-width:420px) and (orientation:portrait)
- (max-width:780px), (hover:none) and (pointer:coarse) and (max-width:1024px)

Variáveis: .

Amostra de seletores:
```css
  .port-ui .port-layout--home .port-actions {
  .theme-mare-negra .port-layout--home .port-actions .port-choice {
  .port-ui .port-layout--home .port-actions [data-action="council"] {
  .port-ui .port-layout--home .port-actions .port-choice__icon {
  .theme-mare-negra .port-layout--home .port-actions .port-choice__copy strong {
  .theme-mare-negra .port-layout--home .port-actions .port-choice__copy small {
  .port-ui .port-layout--home .port-actions .port-choice__arrow {
  .port-ui.port-ui--readable .port-layout--home .port-actions .port-choice__copy strong {
  .port-ui.port-ui--readable .port-layout--home .port-actions .port-choice__copy small {
  .port-ui .port-page--yard {
  .port-ui .port-page--yard .port-page__header {
  .theme-mare-negra .port-page--yard .port-page__header h1 {
  .port-ui .port-page--yard .port-page__header>p {
  .port-ui .port-page--yard .port-page__balance {
  .port-ui .port-page--yard .port-page__balance strong {
  .port-ui .port-page--yard .port-ship-evolution {
  .port-ui .port-page--yard .port-ship-evolution strong {
  .port-ui .port-page--yard .port-page__header .port-ship-evolution p {
  .port-ui .port-page--yard .port-tabs {
  .port-ui .port-page--yard .port-tabs__hint {
  .port-ui .port-page--yard .port-tabs button {
  .port-ui .port-page--yard .port-upgrades {
  .port-ui .port-page--yard .port-upgrade {
  .port-ui .port-layout--home .port-actions {
  .port-ui .port-page--yard .port-page__header {
```