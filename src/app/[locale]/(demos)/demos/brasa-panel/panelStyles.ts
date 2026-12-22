import { BP, BP_READY } from './bpAssets'
import { QUERIES } from '@/components/home/fx/caps'

/* Estilos de «El pase». Todo cuelga de `.bp`; el glass (`.dg`, `.dg-lite`) viene de demos.css.
   Una sola paleta: los 7 tokens de `.bp{}` (los únicos hex del archivo). Todo lo demás son derivados con color-mix().
   Panel solo en oscuro (sala de servicio de noche). Texto mínimo 12 px. */
const img = (u: string) => `url(${u})`
const rielM = !BP_READY.riel ? '.bp-rielm{display:none}' : `.bp-bar,.bp-rielm{background:${img(BP.rielM)} 50% 50%/100% auto no-repeat}`
const rielD = BP_READY.acceso ? `.bp-lg-rail{background:${img(BP.rielD)} 50% 50%/100% auto no-repeat}` : ''
const fondos = BP_READY.fondos
  ? `.bp-bgimg[data-p=salon]{background-image:${img(BP.fondoSalon)};--veil:.5}.bp-bgimg[data-p=cocina]{background-image:${img(BP.fondoCocina)}}.bp-bgimg[data-p=caja]{background-image:${img(BP.fondoCaja)}}.bp-bgimg[data-p=m]{background-image:${img(BP.fondoM)}}
.bp-tkt::after,.bp-tk::after,.bp-rcp::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:${img(BP.texPapel)} 0 0/240px auto;opacity:.1}`
  : ''
/* Pinza de Blender (br-pinza-comanda, 240 px; ojal en (120, 31,4) y borde del papel en y=146,7 del archivo) a 0,5x: 120 px.
   Un riel continuo por carril (`.bp-rielm`/`.bp-bar`, br-riel-m a todo el ancho, ganchos en 20,9 · 42,7 · 57,8 · 79,2 %) y las pinzas
   cuelgan de él: cada pinza se centra en el gancho del 42,7 % (misma vertical que el gancho), el ojal a 15,7 px de su borde superior y el papel
   arranca 73,35 px bajo él. La lista sube (margen en % = ancho del contenedor) para que el ojal de la primera comanda quede en el centro de la barra
   (centro de la barra = 49 % de su alto, alto = 10 % del ancho). La mandíbula (43 px) tapa la cabecera: el ticket lleva padding-top 54. */
const pinza = BP_READY.pinza
  ? `.bp-tkt-w,.bp-tk-wrap{position:relative;padding-top:73.35px}
.bp-tkt-w::after,.bp-tk-wrap::after{content:"";position:absolute;z-index:3;left:calc(42.7% - 60px);top:0;width:120px;height:120px;pointer-events:none;background:${img(BP.pinza)} 0 0/100% 100% no-repeat}
@media (min-resolution:1.5dppx){.bp-tkt-w::after,.bp-tk-wrap::after{background-image:image-set(${img(BP.pinza)} 1x,${img(BP.pinza2x)} 2x)}}
.bp-tkt,.bp-tk{overflow:visible;padding-top:54px}
.bp-lane-l,.bp-rail-list{margin-top:calc(-4.9% - 15.7px)}`
  : ''
const acceso = BP_READY.acceso ? `.bp-lg-bg{background-image:${img(BP.acceso)}}` : ''

export const PANEL_CSS = `
.bp{--bp-bg:#1C140E;--bp-ink:#F3E7D3;--bp-muted:#B8A48C;--bp-brass:#C79A5B;--bp-ember:#E2803F;--bp-teja:#A53D1E;--bp-ok:#6bbf7a;
--bp-line:color-mix(in srgb,var(--bp-ink) 12%,transparent);--bp-surf:color-mix(in srgb,var(--bp-ink) 6%,transparent);--bp-well:color-mix(in srgb,var(--bp-bg) 55%,black);--bp-shadow:color-mix(in srgb,black 70%,transparent);
--bp-riel:cubic-bezier(.2,.9,.25,1.15);--bp-riel-dur:420ms;--bp-print:600ms steps(12,end);--bp-out:320ms cubic-bezier(.5,0,.9,.4);--bp-strike:240ms;--bp-ease-out:cubic-bezier(.23,1,.32,1);--d-press:140ms;--d-ui:220ms;
position:relative;isolation:isolate;min-height:100vh;background:var(--bp-bg);color:var(--bp-ink);font-family:var(--f-figtree),system-ui,sans-serif;overflow-x:clip}
.bp *{box-sizing:border-box}
.bp [data-tone=ink]{--tone:var(--bp-ink)}.bp [data-tone=muted]{--tone:var(--bp-muted)}.bp [data-tone=brass]{--tone:var(--bp-brass)}.bp [data-tone=ember]{--tone:var(--bp-ember)}.bp [data-tone=ok]{--tone:var(--bp-ok)}.bp [data-tone=teja]{--tone:var(--bp-teja)}
.bp h1,.bp h2,.bp h3,.bp .serif,.bp .bp-num{font-family:var(--f-fraunces),Georgia,serif;font-variant-numeric:lining-nums}
.bp .bp-mono,.bp-mono{font-family:var(--f-plex),ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums;letter-spacing:0}
.bp .bp-num{font-weight:600;letter-spacing:-.01em;color:var(--bp-ink)}
.bp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.bp-bg{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:var(--bp-bg)}
.bp-bgimg{position:absolute;inset:0;background:50% 50%/cover no-repeat;opacity:0;--veil:.35}
.bp-bgimg::after{content:"";position:absolute;inset:0;background:color-mix(in srgb,var(--bp-bg) calc(var(--veil)*100%),transparent)}
.bp-bg[data-bg=salon] [data-p=salon],.bp-bg[data-bg=cocina] [data-p=cocina],.bp-bg[data-bg=caja] [data-p=caja]{opacity:1}
.bp-bgimg[data-p=m]{display:none;opacity:1}
.bp-lamp-h{position:absolute;inset:0;background:linear-gradient(180deg,color-mix(in srgb,var(--bp-ember) 6%,transparent),transparent 40%)}
@media (max-width:640px){.bp-bgimg:not([data-p=m]){display:none}.bp-bgimg[data-p=m]{display:block}}
${fondos}
.bp ::-webkit-scrollbar{width:8px;height:8px}.bp ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--bp-ink) 16%,transparent);border-radius:8px}.bp ::-webkit-scrollbar-track{background:transparent}
.bp button{font-family:inherit;min-height:44px}
.bp .bp-tb-top{min-height:0}
.bp :focus-visible{outline:2px solid var(--bp-ember);outline-offset:2px}
.bp-eyebrow{font-size:12px;text-transform:uppercase;letter-spacing:.14em;color:var(--bp-muted);font-weight:600}
.bp-dim{color:var(--bp-muted);font-size:12px}
.bp-lamp{background:linear-gradient(180deg,color-mix(in srgb,var(--bp-ember) 18%,transparent),transparent 40%),var(--g-tint)}
.bp-h2{font-size:22px;font-weight:600;margin:0}
.bp-chip{background:var(--bp-surf);border:1px solid var(--bp-line);border-radius:9px;color:var(--bp-ink)}
input.bp-chip{min-height:44px}
.bp input:focus{outline:none;border-color:var(--bp-ember)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--bp-ember) 30%,transparent)}
.bp-well{background:var(--bp-well)!important}
.bp-empty{border-style:dashed!important;color:var(--bp-muted)}
.bp-tone{color:var(--tone,var(--bp-ink))}
.bp-ok-t{color:var(--bp-ok)}.bp-brass-t{color:var(--bp-brass)}
.bp-ell{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-r{text-align:right;min-width:72px}

/* ---- chips de estado (WCAG 1.4.1: siempre con texto o glifo) y botones ---- */
.bp-st{--tone:var(--bp-muted);display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;font-style:normal;padding:3px 10px;border-radius:20px;white-space:nowrap;color:var(--tone);background:color-mix(in srgb,var(--tone) 16%,transparent)}
.bp-st[data-tone=teja]{background:var(--bp-teja);color:var(--bp-ink)}
.bp-st-s{padding:2px 8px}
.bp-btn{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid transparent;font-size:13.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;background:transparent;color:var(--bp-ink)}
.bp-btn[data-v=ember]{background:var(--bp-ember);color:var(--bp-bg)}
.bp-btn[data-v=ok]{background:var(--bp-ok);color:var(--bp-bg)}
.bp-btn[data-v=brass]{background:var(--bp-brass);color:var(--bp-bg)}
.bp-btn[data-v=teja]{background:var(--bp-teja);color:var(--bp-ink)}
.bp-btn[data-v=ghost]{border-color:var(--bp-line);background:var(--bp-surf)}
.bp-btn[data-v=brass-o]{border-color:var(--bp-brass);color:var(--bp-brass)}
.bp-btn[data-v=link]{color:var(--bp-muted);text-decoration:underline;font-weight:600;font-size:12.5px;padding:0 6px}
.bp-btn:disabled{opacity:.45;cursor:not-allowed}
.bp-pill{padding:0 14px;border-radius:22px;border:1px solid currentColor;background:transparent;color:var(--tone,var(--bp-ink));font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap}
.bp-pill-f{border-color:var(--bp-line);color:var(--bp-muted)}
.bp-pill-f[aria-pressed=true]{background:var(--tone);color:var(--bp-bg);border-color:var(--tone)}
.bp-kchip{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:2px 9px;border-radius:20px;white-space:nowrap;background:var(--bp-surf);border:1px solid var(--bp-line);color:var(--bp-ink)}
.bp-timer{--tone:var(--bp-ink);display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:2px 9px;border-radius:20px;color:var(--tone);background:color-mix(in srgb,var(--tone) 12%,transparent);white-space:nowrap}
.bp-flag{font-weight:700}
.bp-chips-s{display:flex;flex-wrap:wrap;gap:6px}
.bp-dot{width:9px;height:9px;border-radius:50%;background:var(--tone,var(--bp-muted));flex:none}
.bp-band{display:flex;align-items:center;gap:10px;margin:0 28px 12px;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:600;--tone:var(--bp-brass);color:var(--tone);background:color-mix(in srgb,var(--tone) 16%,var(--bp-bg));border:1px solid color-mix(in srgb,var(--tone) 40%,transparent)}
.bp-band .bp-btn{margin-left:auto}
.bp-band-err{--tone:var(--bp-ember)}
.bp-view .bp-band{margin:0 0 14px}
.bp-band-s{margin:12px 0 0}
.bp-load{margin:0 0 12px;font-size:13px;color:var(--bp-muted)}

/* ---- cabecera de servicio ---- */
.bp-head{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:24px;padding:12px 28px;background:var(--bp-bg);border-bottom:1px solid var(--bp-line)}
.bp-brandrow{display:flex;align-items:center;gap:11px;min-width:0}
.bp-logo{width:36px;height:36px;border-radius:10px;background:var(--bp-ember);display:inline-flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;color:var(--bp-bg)}
.bp-brand{font-size:21px;font-weight:600;letter-spacing:.22em;line-height:1}
.bp-metrics{display:flex;gap:30px;flex:1;justify-content:center;min-width:0}
.bp-m{display:flex;flex-direction:column;gap:3px;align-items:flex-start}
.bp-clock{font-size:22px;font-weight:500;line-height:1}
.bp-covers{font-size:22px;line-height:1;display:inline-flex}
.bp-kit{--tone:var(--bp-ink);display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:700;line-height:22px;color:var(--tone)}
.bp-kit i{width:9px;height:9px;border-radius:50%;background:currentColor;box-shadow:0 0 12px currentColor}
.bp-who{display:flex;align-items:center;gap:10px;flex-shrink:0}
.bp-av{width:36px;height:36px;border-radius:50%;background:var(--bp-ember);color:var(--bp-bg);display:inline-flex;align-items:center;justify-content:center;font-weight:700;flex:none}
.bp-av-s{width:38px;height:38px}.bp-av-l{width:48px;height:48px;font-size:17px}
.bp-who-t{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.bp-who-t b{font-size:13px;white-space:nowrap}.bp-who-t small{font-size:12px;color:var(--bp-muted)}
.bp-ib{width:44px;height:44px;border-radius:10px;border:1px solid var(--bp-line);background:var(--bp-surf);color:var(--bp-ink);cursor:pointer;font-size:17px;display:inline-flex;align-items:center;justify-content:center}
.bp-ib:hover{border-color:var(--bp-ember)}.bp-ib[aria-disabled=true]{opacity:.45;cursor:not-allowed}
.bp-spin{display:inline-block}
.bp-odo{display:inline-flex}
.bp-odo-d{display:inline-block;height:1em;width:.64em;overflow:hidden;line-height:1}
.bp-odo-r{display:flex;flex-direction:column;transition:transform .8s var(--bp-ease-out)}
.bp-odo-r>span{height:1em;line-height:1;text-align:center}

/* ---- pestañas de vidrio bajo la cabecera ---- */
.bp-tabs{position:sticky;top:61px;z-index:29;padding:10px 28px 8px;background:var(--bp-bg);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.bp-tabs-in{display:flex;gap:4px;padding:5px;overflow-x:auto;scrollbar-width:none;width:fit-content;max-width:100%}
.bp-tabs-in::-webkit-scrollbar{display:none}
.bp-tab,.bp-tab-more{position:relative;min-height:44px;padding:0 16px;border:0;border-radius:8px;background:transparent;color:var(--bp-muted);cursor:pointer;font-size:14px;font-weight:600;white-space:nowrap;display:inline-flex;align-items:center;gap:8px;transition:background var(--d-ui),color var(--d-ui)}
.bp-tab:hover,.bp-tab-more:hover{color:var(--bp-ink);background:var(--bp-surf)}
.bp-tab[aria-current=page],.bp-tab-more[aria-current=page]{color:var(--bp-ink);background:color-mix(in srgb,var(--bp-ember) 22%,transparent);box-shadow:inset 0 -2px 0 var(--bp-ember)}
.bp-ti{display:none;font-size:22px;line-height:1}
.bp-tab-more{display:none}
.bp-badge{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--bp-ember);color:var(--bp-bg);font-size:12px;display:inline-flex;align-items:center;justify-content:center}
.bp-mscrim{display:none}

/* ---- cuerpo: riel 300 + vista ---- */
.bp-main{display:grid;grid-template-columns:300px minmax(0,1fr);gap:22px;padding:18px 28px 56px;align-items:start}
.bp-main.is-solo{grid-template-columns:minmax(0,1fr)}
.bp-view{min-width:0}
.bp-title{margin-bottom:18px}
.bp-title h1{font-size:34px;font-weight:600;margin:0;line-height:1.05;letter-spacing:-.01em}
.bp-title p{margin:6px 0 0;font-size:13.5px;color:var(--bp-muted)}

/* ---- movimiento propio: «el riel». Entrada una sola vez por carga (.bp-boot); nunca al cambiar de pestaña ---- */
.bp-boot .bp-in{animation:bpIn var(--bp-riel-dur) var(--bp-riel) both;animation-delay:calc(var(--i,0)*60ms)}
@keyframes bpIn{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
.bp-print{animation:bpPrint var(--bp-print) both}
@keyframes bpPrint{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
.bp-card.bp-out{animation:bpOut var(--bp-out) both;pointer-events:none}
@keyframes bpOut{to{opacity:0;transform:translateX(70px) rotate(2deg)}}
@keyframes bpFade{from{opacity:0}to{opacity:1}}
.bp-sk{background:var(--bp-surf);border-radius:8px;animation:bpSk 1.2s ease-in-out infinite}
.bp-sk-tk{height:120px;border-radius:6px}.bp-sk-n{height:38px;width:70%;margin-top:8px}.bp-sk-l{display:inline-block;height:14px;width:50%}
@keyframes bpSk{0%,100%{opacity:.55}50%{opacity:.85}}

/* ---- riel global ---- */
.bp-rail{position:sticky;top:132px;max-height:calc(100vh - 150px);overflow:auto;padding-bottom:12px}
.bp-rail-h{display:flex;align-items:center;justify-content:space-between;padding:0 4px 8px}
.bp-rail-h b{background:color-mix(in srgb,var(--bp-ember) 20%,transparent);color:var(--bp-ember);min-width:26px;height:22px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;font-size:12px}
.bp-bar{aspect-ratio:10/1}
${rielM}
.bp-rail-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.bp-tk-wrap{position:relative;padding-top:8px}
.bp-tk{position:relative;padding:11px 14px 12px;border-left:3px solid var(--tkc,var(--bp-ink));--g-radius:6px;overflow:hidden}
.bp-tk[data-age="1"]{--tkc:var(--bp-brass)}.bp-tk[data-age="2"]{--tkc:var(--bp-ember)}.bp-tk[data-age="x"]{--tkc:var(--bp-ok)}
.bp-tk header{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12px}
.bp-tk-id{display:flex;align-items:baseline;gap:8px;min-width:0}
.bp-tk header b{color:var(--bp-ember);font-size:12.5px;white-space:nowrap;min-width:64px}
.bp-age{color:var(--tkc);font-weight:600;font-size:13px}
.bp-tk-c{font-weight:700;font-size:14px;margin-top:5px}
.bp-tk-s{font-size:12.5px;color:var(--bp-muted);margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bp-tk-d{display:flex;align-items:center;gap:6px;margin-top:3px;font-size:12px;color:var(--bp-brass)}.bp-tk-d span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-tk footer{display:flex;justify-content:space-between;align-items:center;margin-top:8px;border-top:1px dashed var(--bp-line);padding-top:7px}
.bp-tk footer b{font-size:17px}
.bp-rail-empty{padding:28px 10px;text-align:center;font-size:20px;color:var(--bp-ink)}
.bp-rail-empty small{display:block;font-family:var(--f-figtree),sans-serif;font-size:13px;color:var(--bp-muted);margin-top:4px}

/* ---- Operaciones / Cocina / Barra: tres rieles ---- */
.bp-filters{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.bp-chips{display:flex;gap:8px;flex-wrap:wrap}
.bp-fchip{--tone:var(--bp-ink);display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 14px;border-radius:9px;border:1px solid var(--bp-line);background:transparent;color:var(--bp-muted);font-size:12.5px;font-weight:600;cursor:pointer}
.bp-fchip[aria-pressed=true]{background:color-mix(in srgb,var(--bp-ember) 18%,transparent);border-color:var(--bp-ember);color:var(--bp-ink)}
.bp-fchip[data-tone=ember]{color:var(--bp-ember);border-color:var(--bp-ember)}
.bp-fchip .bp-mono{opacity:.8}
.bp-ticker{display:flex;flex-wrap:wrap;gap:6px 30px;margin:0 0 16px;padding:12px 20px}
.bp-ticker>div{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap}
.bp-ticker dt{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--bp-muted)}
.bp-ticker dd{margin:0;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.bp-ticker-g dd,.bp-ticker-h dd{font-size:16px}
.bp-alerts{margin-left:auto;align-items:center}
.bp-ops{display:flex;flex-direction:column}
.bp-seg{display:none}
.bp-lanes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:start}
.bp-lane-col{min-width:0;position:relative;border-radius:12px}
.bp-lane-h{padding:0 2px}
.bp-rielm{aspect-ratio:10/1}
.bp-lane-t{display:flex;align-items:baseline;gap:10px;margin-top:2px}
.bp-lane-t h2{font-size:20px;font-weight:600;margin:0}
.bp-count{--tone:var(--bp-muted);min-width:26px;height:22px;padding:0 7px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;color:var(--tone);background:color-mix(in srgb,var(--tone) 16%,transparent)}
.bp-lane-h p{margin:2px 0 0;font-size:12px;color:var(--bp-muted)}
.bp-lane-l{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:12px}
.bp-lane-empty{margin:10px 0 0;padding:18px 10px;text-align:center;font-size:12.5px;color:var(--bp-muted);border:1px dashed var(--bp-line);border-radius:8px}
.bp-tkt{position:relative;padding:14px;border-left:3px solid var(--tone);--g-radius:6px;overflow:hidden}
.bp-tkt-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.bp-code{color:var(--bp-ember);font-size:13px;white-space:nowrap;min-width:64px}
.bp-tkt-h .bp-timer{margin-left:auto}
.bp-tkt-lines{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.bp-tkt-lines li{display:flex;gap:9px;align-items:baseline;font-size:14px}
.bp-q{color:var(--bp-ember);font-weight:600;min-width:24px;flex:none}
.bp-n{min-width:0;overflow-wrap:anywhere;font-weight:600}
.bp-ls{display:inline-flex;color:var(--bp-muted);flex:none;align-self:center;font-size:14px}
.bp-note{display:flex;gap:8px;align-items:flex-start;margin-top:10px;padding:8px 10px;border-radius:9px;font-size:12px;line-height:1.35;color:var(--bp-brass);background:color-mix(in srgb,var(--bp-brass) 16%,transparent);border:1px solid color-mix(in srgb,var(--bp-brass) 40%,transparent)}
.bp-note small{color:var(--bp-muted);font-size:12px}
.bp-note-s{display:flex;width:fit-content;max-width:100%;margin-top:5px;padding:2px 8px;font-weight:600}
.bp-moreln{margin-top:4px}
.bp-dlv{display:flex;align-items:center;gap:6px;margin:10px 0 0;font-size:12px;color:var(--bp-brass)}
.bp-dlv span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.bp-dlv-w span{white-space:normal;overflow-wrap:anywhere}
.bp-alert{--tone:var(--bp-brass);display:flex;align-items:center;gap:6px;margin:10px 0 0;font-size:12px;font-weight:600;color:var(--tone)}
.bp-tkt-f{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:12px;padding-top:8px;border-top:1px dashed var(--bp-line)}
.bp-cust{font-size:12px;color:var(--bp-muted)}
.bp-price-t{font-size:17px}
.bp-acts{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:10px}
.bp-act{flex:1 0 100%}
@media ${QUERIES.drag}{.bp-tkt{cursor:grab}.bp-tkt[data-drag]{cursor:grabbing}}
.bp-tkt[data-drag]{background:var(--bp-bg);-webkit-user-select:none;user-select:none;will-change:transform;box-shadow:0 18px 40px color-mix(in srgb,#000 70%,transparent);pointer-events:none}
.bp-tkt-w[data-drag]{position:relative;z-index:30}
.bp-lane-col:has([data-drag]){z-index:30}
.bp-lane-col[data-drop]{outline:1px dashed color-mix(in srgb,var(--bp-ember) 55%,transparent);outline-offset:4px}
.bp-lane-col[data-over]{outline:1px solid color-mix(in srgb,var(--bp-ink) 30%,transparent);outline-offset:4px}
.bp-lane-col[data-drop][data-over]{outline:2px solid var(--bp-ember);background:color-mix(in srgb,var(--bp-ember) 8%,transparent)}
[data-pulse]{animation:bpPulse 520ms var(--bp-ease-out)}
@keyframes bpPulse{35%{transform:scale(1.35);background:color-mix(in srgb,var(--bp-ember) 40%,transparent)}}
.bp-inline{--tone:var(--bp-brass);margin-top:10px;padding:10px 12px;border-radius:10px;font-size:12.5px;background:color-mix(in srgb,var(--tone) 10%,transparent);border:1px solid color-mix(in srgb,var(--tone) 35%,transparent)}
.bp-inline[data-tone=teja]{background:color-mix(in srgb,var(--bp-teja) 30%,transparent);border-color:var(--bp-teja)}
.bp-inline p{margin:0 0 8px;line-height:1.4}
.bp-inline-a{display:flex;gap:8px;flex-wrap:wrap}
.bp-ta{width:100%;min-height:56px;padding:8px 10px;font:inherit;font-size:13px;resize:vertical;margin-bottom:8px}
.bp-void-strip{margin-top:18px}
.bp-void-strip summary{cursor:pointer;padding:12px 16px;font-size:13px;font-weight:600;min-height:44px;display:flex;align-items:center;gap:6px}
.bp-void-strip ul{list-style:none;margin:0;padding:0 16px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.bp-voidc{padding:10px 12px;border:1px dashed var(--bp-line);border-radius:8px;color:var(--bp-muted)}
.bp-voidc-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}
.bp-voidc-i{display:flex;flex-direction:column;gap:2px;margin:8px 0;font-size:13px}
.bp-voidc small{font-size:12px}
.bp-empty-big{padding:36px 20px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;margin-bottom:14px}
.bp-empty-big b{font-size:20px;font-family:var(--f-fraunces),serif}.bp-empty-big span{font-size:13.5px;color:var(--bp-muted)}
.bp-empty-i{font-size:30px}
.bp-art{color:var(--bp-brass);opacity:.7}.bp-art-ticket{width:72px;height:96px}.bp-art-flame{width:28px;height:42px;flex:none}
.bp-load{display:flex;align-items:center;gap:12px}
.bp-bgimg[data-p=cocina]::before{content:"";position:absolute;inset:0;z-index:1;background:var(--bp-ink);opacity:.04;-webkit-mask:url(/demos/brasa-panel/svg/bp-trama-cuadricula-cocina.svg) 0 0/32px 32px;mask:url(/demos/brasa-panel/svg/bp-trama-cuadricula-cocina.svg) 0 0/32px 32px}
.bp-empty-t2{padding:22px;text-align:center;font-size:12.5px}

/* ---- resumen ---- */
.bp-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:12px}
.bp-kpi{padding:18px 20px}
.bp-big{font-size:42px;line-height:1.05;margin-top:8px;word-break:break-word}
.bp-kpi-sub{font-size:12.5px;color:var(--bp-muted);margin-top:4px}
.bp-ticker-g{display:flex}
.bp-grid-2{display:grid;grid-template-columns:1.25fr 1fr;gap:16px;margin-top:16px}
.bp-grid-2>*{min-width:0}
.bp-pane{padding:20px 22px}
.bp-pane-m{margin-bottom:18px}
.bp-pane h3{font-size:19px;font-weight:600;margin:0 0 14px}
.bp-pane-h{display:flex;justify-content:space-between;align-items:baseline}
.bp-sub{margin:0 0 14px}
.bp-empty-t{color:var(--bp-muted);font-size:13px}
.bp-rank{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px}
.bp-rank li>div:first-child{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;margin-bottom:6px}
.bp-rank li>div:first-child span{font-weight:600;min-width:0}
.bp-rank small{color:var(--bp-muted);font-size:12px}
.bp-fill{--tone:var(--bp-ember);height:8px;border-radius:4px;background:var(--bp-well);overflow:hidden}
.bp-fill i{display:block;height:100%;border-radius:4px;background:var(--tone)}
.bp-fill-l{height:10px}
.bp-curve{position:relative;margin:0}
.bp-curve svg{display:block;width:100%;height:170px}
.bp-stop{stop-color:var(--bp-ember)}.bp-line{stroke:var(--bp-ember)}.bp-grid-l{stroke:var(--bp-line)}
.bp-line{stroke-dasharray:1}
.bp-peak{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:none}
.bp-peak b{font-size:12px;background:var(--bp-ember);color:var(--bp-bg);padding:2px 7px;border-radius:6px}
.bp-peak i{width:9px;height:9px;border-radius:50%;background:var(--bp-ember);box-shadow:0 0 0 4px color-mix(in srgb,var(--bp-ember) 30%,transparent);order:2;transform:translateY(5px)}
.bp-curve-x{display:flex;justify-content:space-between;font-size:12px;color:var(--bp-muted);padding:0 2px}
.bp-curve-empty{position:absolute;inset:0 0 24px;display:flex;align-items:center;justify-content:center;color:var(--bp-muted);font-size:13px}
.bp-boot .bp-draw{animation:bpDraw 600ms var(--bp-ease-out) both}
@keyframes bpDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.bp-boot .bp-area{animation:bpFade 600ms var(--bp-ease-out) 300ms both}

/* ---- sala (isométrica de respaldo + GLB de Blender) ---- */
.bp-sala{padding:18px 20px 14px;overflow:hidden}
.bp-sala-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 20px}
.bp-legend{display:flex;flex-wrap:wrap;gap:6px 16px;list-style:none;margin:0;padding:0;font-size:12.5px;color:var(--bp-ink)}
.bp-lg{display:inline-flex;align-items:center;gap:7px}
.bp-lg i{width:11px;height:11px;border-radius:3px;background:var(--tc)}.bp-lg b{color:var(--bp-muted);font-size:12px}
.bp-k-free{--tc:var(--bp-muted);--tt:var(--bp-bg)}.bp-k-busy{--tc:var(--bp-ink);--tt:var(--bp-bg)}.bp-k-bill{--tc:var(--bp-ember);--tt:var(--bp-bg)}.bp-k-held{--tc:var(--bp-brass);--tt:var(--bp-bg)}
.bp-sala-stage{position:relative;margin-top:6px}
.bp-iso-wrap{height:clamp(380px,32vw,470px);display:flex;align-items:center;justify-content:center;perspective:1800px;overflow:hidden}
.bp-iso{--ts:66px;display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:12px;transform-style:preserve-3d;transform:rotateX(52deg) rotateZ(-38deg)}
.bp-zone{position:relative;container-type:inline-size;border-radius:10px;padding:22px 12px 12px;background:color-mix(in srgb,var(--bp-brass) 12%,transparent);border:1px solid color-mix(in srgb,var(--bp-brass) 28%,transparent);box-shadow:0 10px 0 -2px var(--bp-shadow),0 22px 30px -10px var(--bp-shadow);transform-style:preserve-3d}
.bp-zone-name{position:absolute;top:4px;left:10px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--bp-brass)}
@container (max-width:96px){.bp-zone-name{display:none}}
.bp-zone-grid{display:grid;grid-template-columns:repeat(var(--cols,4),var(--ts));gap:10px;justify-content:center;transform-style:preserve-3d}
.bp-z0{--cols:4}.bp-z1{--cols:3}.bp-z2{--cols:2}.bp-z3{--cols:3}
.bp-tb{position:relative;width:var(--ts);height:var(--ts);padding:0;border:0;background:none;cursor:pointer;transform-style:preserve-3d;min-width:0;border-radius:6px}
.bp-tb::before{content:"";position:absolute;inset:12%;border-radius:22%;background:var(--bp-shadow);filter:blur(3px);transform:translateZ(0)}
.bp-tb-top{position:absolute;inset:8%;border-radius:22%;background:var(--tc);color:var(--tt);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px var(--bp-shadow);transform:translateZ(12px);transition:transform .26s var(--bp-ease-out)}
.bp-tb-txt{display:block;font-size:15px;font-weight:700;line-height:1;transform:rotateZ(38deg) rotateX(-52deg)}
.bp-tb.is-sel .bp-tb-top{transform:translateZ(30px);box-shadow:0 0 0 2px var(--bp-ink),0 0 22px var(--tc)}
.bp-tb:hover .bp-tb-top{transform:translateZ(20px)}
.bp-tb.bp-k-bill .bp-tb-top{box-shadow:0 0 0 1px var(--bp-shadow),0 0 18px color-mix(in srgb,var(--bp-ember) 80%,transparent)}
.bp-flat{display:none}
.bp-3d{position:relative}
.bp-3d.on{height:clamp(340px,32vw,470px)}
.bp-sala.is-tall .bp-3d.on{height:clamp(400px,38vw,560px)}
.bp-3d.on .bp-iso-wrap{position:absolute;inset:0;height:auto}
.bp-3d.on.is-ready .bp-iso-wrap{opacity:0;pointer-events:none}
.bp-3d canvas{touch-action:pan-y}
.bp-sala.is-lost .bp-iso-wrap{display:none}.bp-sala.is-lost .bp-flat{display:block}
.bp-flat-h{display:flex;align-items:baseline;gap:10px;margin:14px 0 8px}.bp-flat-h h3{font-size:17px;margin:0}.bp-flat-h span{font-size:12px;color:var(--bp-muted)}
.bp-flat-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:9px}
.bp-ft{min-height:64px;border-radius:10px;border:1px solid var(--bp-line);background:color-mix(in srgb,var(--tc) 22%,transparent);color:var(--bp-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;padding:6px}
.bp-ft span{font-size:20px;font-weight:600}.bp-ft small{font-size:12px;color:var(--bp-ink)}
.bp-ft.bp-k-free{background:var(--bp-surf)}
.bp-ft.is-sel{border-color:var(--bp-ink);box-shadow:0 0 0 2px color-mix(in srgb,var(--bp-ink) 35%,transparent)}
.bp-ft.bp-k-bill{border-color:var(--bp-ember)}
.bp-hint{margin:2px 0 0;font-size:12.5px;color:var(--bp-muted);text-align:center}
.bp-hint-l{text-align:left}
.bp-sheet{position:absolute;top:8px;right:0;width:min(340px,100%);padding:16px 18px;z-index:5;max-height:100%;overflow:auto}
.bp-sheet-h{display:flex;justify-content:space-between;align-items:center}.bp-sheet-h h3{margin:0;font-size:22px}
.bp-x{width:44px;height:44px;border-radius:10px;border:1px solid var(--bp-line);background:transparent;color:var(--bp-ink);cursor:pointer}
.bp-sheet .bp-x{margin:-6px -8px -6px 0}
.bp-sheet-sub{font-size:13px;color:var(--bp-muted);margin:2px 0 10px}
.bp-sheet-g{margin-top:10px}.bp-sheet-g .bp-eyebrow{margin-bottom:4px}
.bp-sheet-r{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--bp-line);font-size:13px}
.bp-sheet-r small{display:block;color:var(--bp-muted);font-size:12px}
.bp-sheet-f{display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:12px;border-top:1px solid var(--bp-line);font-size:12px;color:var(--bp-muted)}.bp-sheet-f b{font-size:24px;color:var(--bp-ember)}
.bp-sala.is-tall .bp-iso-wrap{height:clamp(440px,38vw,560px)}
@media (min-width:1400px){.bp-iso{--ts:70px}}

/* ---- acceso: foto de la pasada, riel de acero y 4 comandas colgadas ---- */
.bp-login{--g-tint-lite:color-mix(in srgb,var(--bp-bg) 86%,transparent);position:relative;isolation:isolate;min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto 1fr auto auto auto;grid-template-areas:"top" "rail" "roles" "form" "gap" "head" "hint" "live";padding:28px 0 36px}
.bp-lg-bg{position:fixed;inset:0;z-index:-1;background:var(--bp-bg) 50% 0/cover no-repeat;pointer-events:none}
.bp-lg-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,color-mix(in srgb,var(--bp-bg) 80%,transparent))}
${acceso}
${pinza}
.bp-login-top{grid-area:top;display:flex;align-items:center;gap:12px;padding:0 clamp(18px,5vw,64px)}
.bp-login-top .bp-brand{font-size:26px}
.bp-lg-rail{grid-area:rail;margin-top:8px;aspect-ratio:3840/200}
${rielD}
.bp-roles{grid-area:roles;list-style:none;margin:-8px auto 0;width:86.4%;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start}
.bp-roles li{padding:0 10px;transition:transform var(--bp-riel-dur) var(--bp-riel),opacity 320ms var(--bp-riel)}
.bp-roles li.is-sel{transform:translateY(14px)}.bp-roles li.is-dim{opacity:.55}
.bp-login[data-play] .bp-roles li{animation:bpDrop var(--bp-riel-dur) var(--bp-riel) backwards;animation-delay:calc(var(--i)*60ms)}
@keyframes bpDrop{from{opacity:0;transform:translateY(-22px)}to{opacity:1;transform:none}}
.bp-role{width:100%;min-height:124px;text-align:left;padding:14px 16px;cursor:pointer;color:var(--bp-ink);display:grid;grid-template-columns:1fr auto;grid-template-areas:"n i" "nm nm" "ln ln" "em em";row-gap:3px;align-content:start;border-top:3px solid var(--bp-ember);--g-radius:6px;font-family:inherit;transition:background var(--d-ui);box-shadow:0 26px 30px -18px var(--bp-shadow)}
.bp-role:hover{background:color-mix(in srgb,var(--bp-ember) 18%,var(--g-tint-lite))}
.bp-role-n{grid-area:n;font-size:12px;color:var(--bp-ember)}
.bp-role-i{grid-area:i;font-size:22px;color:var(--bp-brass);line-height:1}
.bp-role b{grid-area:nm;font-size:26px;font-weight:600;line-height:1.1}
.bp-role small{grid-area:ln;font-size:13px;color:var(--bp-muted)}
.bp-role-e{grid-area:em;min-width:0;font-size:12px;color:var(--bp-muted);margin-top:6px;padding-top:6px;border-top:1px dashed var(--bp-line);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bp-form{grid-area:form;width:min(460px,calc(100% - 2 * clamp(18px,5vw,64px)));margin:22px 0 0 13.1%;padding:22px 24px;display:flex;flex-direction:column;gap:12px}
.bp-form-h h2{font-size:26px;margin:0}.bp-form-h p{margin:4px 0 0;font-size:13px;color:var(--bp-muted)}
.bp-form label{display:flex;flex-direction:column;gap:6px;font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--bp-muted)}
.bp-form input{padding:0 14px;font-size:15px;font-family:var(--f-plex),monospace;text-transform:none;letter-spacing:0}
.bp-err{display:flex;align-items:center;gap:8px;background:color-mix(in srgb,var(--bp-teja) 30%,transparent);border:1px solid var(--bp-teja);color:var(--bp-ink);border-radius:9px;padding:9px 12px;font-size:13px}
.bp-go{min-height:48px;border:0;border-radius:10px;background:var(--bp-ember);color:var(--bp-bg);font-size:15px;font-weight:700;cursor:pointer}
.bp-demo{margin:0;font-size:12.5px;color:var(--bp-muted)}.bp-demo b{color:var(--bp-ink)}
.bp-login-h{grid-area:head;margin:0;padding:0 clamp(18px,5vw,64px);font-size:clamp(40px,5.2vw,76px);font-weight:600;line-height:1;letter-spacing:-.02em;align-self:end}
.bp-login-hint{grid-area:hint;margin:14px 0 0;padding:0 clamp(18px,5vw,64px);color:var(--bp-ink);font-size:13.5px}
.bp-link{background:none;border:0;color:var(--bp-ember);text-decoration:underline;cursor:pointer;font-size:inherit;padding:0 4px;display:inline-flex;align-items:center;min-height:44px}
/* velo opaco al 88 %: rótulos y cifras ≥ 4,5:1 sobre las lámparas de la foto */
.bp-live{grid-area:live;display:flex;gap:clamp(24px,6vw,90px);margin:12px 0 0 clamp(18px,5vw,64px);padding:14px 20px;width:fit-content;max-width:calc(100% - 2 * clamp(18px,5vw,64px));border-radius:10px;background:color-mix(in srgb,var(--bp-bg) 88%,transparent);flex-wrap:wrap}
.bp-live>div{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.bp-live dt{font-size:12px;text-transform:uppercase;letter-spacing:.16em;color:var(--bp-muted)}
.bp-live dd{margin:0;font-size:clamp(30px,3.4vw,48px);line-height:1;color:var(--bp-ink);display:inline-flex}
.bp-live-k{--tone:var(--bp-ink);color:var(--tone)!important}

/* ---- Gantt de reservas ---- */
.bp-gantt{padding:18px 20px;overflow-x:auto}
.bp-gantt-in{min-width:720px;position:relative}
.bp-gh{display:grid;grid-template-columns:96px repeat(var(--n),1fr);font-size:12px;color:var(--bp-muted);padding-bottom:8px}
.bp-more-r{-webkit-mask-image:linear-gradient(90deg,black calc(100% - 36px),transparent);mask-image:linear-gradient(90deg,black calc(100% - 36px),transparent)}
.bp-more-l{-webkit-mask-image:linear-gradient(270deg,black calc(100% - 36px),transparent);mask-image:linear-gradient(270deg,black calc(100% - 36px),transparent)}
.bp-more-l.bp-more-r{-webkit-mask-image:linear-gradient(90deg,transparent,black 36px,black calc(100% - 36px),transparent);mask-image:linear-gradient(90deg,transparent,black 36px,black calc(100% - 36px),transparent)}
.bp-gb .bp-gn{flex:0 1 auto;min-width:3.4ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-gb>span{flex:none}
.bp-gb .bp-gn{order:3;flex:0 0 100%;min-width:0;font-weight:500}
/* la columna de mesas es pegajosa; solo lleva fondo, sin transparentar las líneas ni desvanecer el nombre, cuando el Gantt se ha desplazado y las barras pasan por debajo */
.bp-gantt-in .bp-gr>b,.bp-gantt-in .bp-gh>span:first-child{position:sticky;left:0;z-index:3;background:transparent}
.bp-gantt.bp-more-l .bp-gr>b,.bp-gantt.bp-more-l .bp-gh>span:first-child{background:linear-gradient(90deg,var(--bp-bg) 84%,transparent)}
.bp-gantt.bp-more-l{-webkit-mask-image:none;mask-image:none}
.bp-gantt.bp-more-l.bp-more-r{-webkit-mask-image:linear-gradient(90deg,black calc(100% - 36px),transparent);mask-image:linear-gradient(90deg,black calc(100% - 36px),transparent)}
.bp-gh span{border-left:1px solid var(--bp-line);padding-left:6px}
.bp-gr{display:grid;grid-template-columns:96px 1fr;align-items:center;min-height:56px;border-top:1px solid var(--bp-line)}
.bp-gr>b{align-self:stretch;display:flex;align-items:center;font-size:14px;font-weight:700}
.bp-gl{position:relative;height:44px;background-image:repeating-linear-gradient(90deg,var(--bp-line) 0 1px,transparent 1px calc(100% / var(--n)))}
.bp-gb{position:absolute;top:0;height:44px;border-radius:7px;padding:0 8px;display:flex;flex-wrap:wrap;align-content:center;align-items:center;gap:0 6px;line-height:1.25;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;background:color-mix(in srgb,var(--bp-ember) 26%,transparent);border:1px solid color-mix(in srgb,var(--bp-ember) 60%,transparent);touch-action:none;cursor:grab}
.bp-now{position:absolute;top:0;bottom:0;width:2px;background:var(--bp-ember);box-shadow:0 0 12px var(--bp-ember);z-index:2}
.bp-now::after{content:"";position:absolute;top:-4px;left:-3px;width:8px;height:8px;border-radius:50%;background:var(--bp-ember)}

/* ---- finanzas / caja / rendimiento / equipo ---- */
.bp-wfp{margin-bottom:18px}
.bp-wf{display:flex;justify-content:center;gap:20px;padding:6px 4px 0;overflow-x:auto}
.bp-wf-c{flex:1 0 76px;max-width:132px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px}
.bp-wf-plot{position:relative;width:100%;height:150px;border-bottom:1px solid var(--bp-line);background:repeating-linear-gradient(180deg,var(--bp-line) 0 1px,transparent 1px 42px)}
.bp-wf-bar{--tone:var(--bp-muted);position:absolute;left:22%;right:22%;border-radius:5px 5px 1px 1px;display:block;background:var(--tone)}
.bp-wf-bar[data-kind=out]{background:color-mix(in srgb,var(--bp-muted) 55%,transparent)}
.bp-wf-bar[data-kind=in]{box-shadow:0 0 18px color-mix(in srgb,var(--bp-ember) 45%,transparent)}
.bp-wf-l{font-size:12px;color:var(--bp-muted);text-align:center;line-height:1.25}
.bp-wf-v{font-size:13px;font-weight:600;color:var(--tone,var(--bp-ink))}
.bp-wf-v[data-tone=muted]{color:var(--bp-ink)}
.bp-boot .bp-wf-bar{transform-origin:bottom;animation:bpGrow 600ms var(--bp-ease-out) both}
@keyframes bpGrow{from{transform:scaleY(0)}to{transform:none}}
.bp-strike{position:relative;display:inline-block}
.bp-strike svg{position:absolute;left:-2px;right:-2px;top:50%;width:calc(100% + 4px);height:12px;transform:translateY(-50%);overflow:visible}
.bp-strike{color:var(--bp-ember)}
.bp-strike path{stroke-dasharray:1}
.bp-strike.is-just path{animation:bpInk var(--bp-strike) ease-out both}
@keyframes bpInk{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.bp-shift{display:grid;grid-template-columns:200px 1fr;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--bp-line)}
.bp-shift-p{display:flex;align-items:center;gap:10px;min-width:0}
.bp-shift-b{position:relative;height:28px;border-radius:6px;background:var(--bp-well);overflow:hidden}
.bp-shift-b i{position:absolute;top:3px;bottom:3px;border-radius:5px;background:color-mix(in srgb,var(--bp-ember) 40%,transparent);border:1px solid var(--bp-ember)}
.bp-shift-t{position:absolute;inset-block:0;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--bp-ink)}
.bp-ini{width:36px;height:36px;border-radius:50%;border:1px solid var(--bp-brass);display:inline-flex;align-items:center;justify-content:center;font-size:18px;font-family:var(--f-fraunces),serif;font-weight:600;font-style:italic;color:var(--bp-brass);flex:none}
.bp-odo-big{font-size:34px;color:var(--bp-ink);display:inline-flex;align-items:baseline}
.bp-cents{font-size:20px}
.bp-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-bottom:20px}
.bp-cards-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.bp-cards-m{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:18px}
.bp-stat{padding:18px;min-width:0}
.bp-stat-t{border-top:3px solid var(--tone)}
.bp-stat-h{display:flex;align-items:center;justify-content:space-between}
.bp-stat-h .bp-eyebrow{letter-spacing:.07em}
.bp-stat-n{font-size:30px;font-weight:600;margin-top:6px}
.bp-stat-st{font-size:14px;font-weight:700;margin-bottom:12px}
.bp-stat-trio{display:flex;gap:14px}.bp-stat-trio .bp-stat-n{font-size:26px;margin-top:0}
.bp-meth-c{display:flex;align-items:center;gap:12px}.bp-meth-c b{font-size:17px}
.bp-cols{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start}
.bp-cols-fin{grid-template-columns:1.1fr .9fr}
.bp-stack-c{display:flex;flex-direction:column;gap:18px}
.bp-pane h3.serif{font-size:20px}
.bp-meth{margin-bottom:15px}
.bp-meth-h{display:flex;justify-content:space-between;gap:10px;font-size:13px;margin-bottom:6px;font-weight:600}
.bp-line-i{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0}
.bp-line-i label{font-size:13px;color:var(--bp-ink)}
.bp-num-i{width:120px;text-align:right;padding:8px 11px;font-size:14px}
.bp-caja-odo{display:flex;justify-content:space-between;align-items:center;padding:6px 0 14px;border-bottom:1px solid var(--bp-line);margin-bottom:4px}
.bp-caja-tot{border-top:1px solid var(--bp-line);border-bottom:0;padding:14px 0 6px;margin-top:10px}
.bp-row-kv{display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-top:1px solid var(--bp-line);font-size:13px;color:var(--bp-muted)}.bp-row-kv b{font-size:14px;color:var(--bp-ink)}
.bp-count-h{margin:14px 0 8px}
.bp-denoms{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.bp-denoms h4{margin:0 0 6px}
.bp-denoms ul{list-style:none;margin:0;padding:0}
.bp-dn{display:grid;grid-template-columns:52px 44px minmax(44px,1fr) 44px 74px;gap:4px;align-items:center;min-height:56px;border-top:1px solid var(--bp-line)}
.bp-dn-l{font-size:14px;font-weight:600}
.bp-dn-b{min-height:44px;width:44px;border-radius:10px;border:1px solid var(--bp-line);background:var(--bp-surf);color:var(--bp-ink);font-size:18px;cursor:pointer}
.bp-dn-i{width:100%;text-align:center;padding:0 4px;font-size:14px}
.bp-dn-s{text-align:right;font-size:13px;color:var(--bp-muted)}
.bp-diff{--tone:var(--bp-ok);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-top:12px;padding:13px 15px;border-radius:12px;color:var(--tone);background:color-mix(in srgb,var(--tone) 16%,transparent)}
.bp-diff-l{font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px}
.bp-diff-v{font-size:22px;font-weight:600}
.bp-diff-m{flex-basis:100%;font-size:12.5px}
.bp-corte{margin-top:18px;padding-top:16px;border-top:1px solid var(--bp-line)}
.bp-corte-b{width:100%;min-height:48px}
.bp-cortes{margin-top:20px}.bp-cortes .bp-eyebrow{margin-bottom:12px}
.bp-rows{overflow:hidden}
.bp-row{display:grid;gap:14px;padding:14px 20px;border-top:1px solid var(--bp-line);align-items:center}
.bp-row:first-child{border-top:0}
.bp-row-z{grid-template-columns:auto 1fr auto auto}
.bp-zid{font-size:12px;font-weight:700;color:var(--bp-brass)}
.bp-zdiff{font-size:12px;font-weight:700;min-width:70px;text-align:right;color:var(--tone,var(--bp-muted))}
.bp-row-t{font-size:14px;font-weight:600;overflow-wrap:anywhere}
.bp-row-p{grid-template-columns:auto 1fr auto auto;padding:12px 0;gap:14px}
.bp-row-m{grid-template-columns:auto 1fr auto;padding:12px 16px}
.bp-add{display:flex;gap:10px;flex-wrap:wrap}
.bp-full{width:100%;padding:11px 13px;font-size:13.5px;margin-bottom:10px}
.bp-cats-e{margin-bottom:12px}
.bp-amount{flex:1 1 160px;display:flex;align-items:center;gap:8px;padding:0 13px}
.bp-amount input{flex:1;background:transparent;border:none;padding:11px 0;font-size:14px;color:var(--bp-ink);outline:none;min-width:0}
.bp-gastos{margin-top:20px}.bp-gastos .bp-eyebrow{margin-bottom:11px}
.bp-glist{display:flex;flex-direction:column;gap:8px}
.bp-gasto{display:flex;align-items:center;gap:12px;padding:8px 13px}
.bp-gasto>div{flex:1;min-width:0}
.bp-neg{font-size:14px;color:var(--bp-ember)}
.bp-x-s{width:44px;height:44px;background:transparent;border:none;color:var(--bp-muted);cursor:pointer;font-size:15px}
.bp-top{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.bp-top li{display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;align-items:center}
.bp-top-r{display:flex;justify-content:space-between;gap:10px;font-size:14px;margin-bottom:7px}.bp-top-r b{font-weight:600}
.bp-intro{display:flex;gap:11px;align-items:flex-start;padding:13px 16px;margin-bottom:16px;font-size:12.5px;line-height:1.55;color:var(--bp-muted)}.bp-intro b{color:var(--bp-ink)}
.bp-team{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.bp-tile{padding:20px;display:flex;align-items:center;gap:14px;cursor:pointer;text-align:left;color:inherit;font:inherit;width:100%}
.bp-tile>div{flex:1;min-width:0}
.bp-tile:hover{border-color:var(--bp-ember)}.bp-tile[aria-pressed=true]{border-color:var(--bp-ember);background:color-mix(in srgb,var(--bp-ember) 12%,var(--g-tint-lite))}
.bp-member{padding:24px;margin-top:22px}
.bp-member-h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.bp-member-id{display:flex;align-items:center;gap:14px}.bp-member-n{font-size:22px;font-weight:600}
.bp-pad{padding:16px 0}

/* ---- mesero: «Para atender» a la izquierda y «En preparación» a la derecha; una sola anatomía de tarjeta ---- */
.bp-chips-l{display:none}
.bp-mz-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 32px;margin-bottom:28px}
.bp-mz-bar .bp-filters{flex-direction:row;flex-wrap:wrap;gap:10px 28px;margin:0}
.bp-mz-bar .bp-chips{align-items:center;gap:2px}
.bp-mz-bar .bp-chips-l{display:block;margin-right:8px;font-size:12.5px;color:var(--bp-muted)}
.bp-mz-bar .bp-fchip{padding:0 12px;border-color:transparent}
.bp-mz-bar .bp-fchip[aria-pressed=true]{border-color:transparent;background:color-mix(in srgb,var(--bp-ink) 11%,transparent)}
.bp-strip{display:flex;flex-wrap:wrap;gap:4px 20px;margin:0;font-size:12.5px;color:var(--bp-muted)}
.bp-strip dt{font-weight:600}.bp-strip dd{margin:0;color:var(--bp-ink)}.bp-strip dd b{font-weight:600;color:var(--tone)}
.bp-mz{display:grid;gap:36px}
.bp-mz-h{display:flex;align-items:baseline;gap:10px;margin-bottom:14px}
.bp-mz-h h2{margin:0;font-size:21px;font-weight:600;line-height:1.2}.bp-mz-h .bp-mono{font-size:14px;color:var(--bp-muted)}
.bp-mz-h p{margin:0 0 0 auto;font-size:12.5px;color:var(--bp-muted);text-align:right}
.bp-mz-none{margin:0;padding:22px 0;border-top:1px solid var(--bp-line);font-size:13.5px;color:var(--bp-muted)}
/* filas flexibles: respetan el orden de espera, igualan los bordes y no dejan tarjetas sueltas junto a un hueco */
.bp-tgrid{display:flex;flex-wrap:wrap;gap:16px;align-items:stretch}
/* Mesa de 3 o más: ocupa dos columnas y reparte a sus comensales en dos, para no dejar un hueco junto a sus vecinas. */
@media (min-width:760px){.bp-tcard.is-big{flex-basis:100%}.is-big .bp-guests{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px}}
@media (min-width:1220px){.is-split .bp-mz-now .is-big .bp-guests{display:block}
.bp-mz.is-split{grid-template-columns:minmax(360px,420px) minmax(0,1fr);gap:32px;align-items:start}
.bp-mz.is-split .bp-mz-now .bp-tcard{flex-basis:100%}}
.bp-tcard{flex:1 1 min(340px,100%);min-width:0;display:flex;flex-direction:column;padding:20px;border:1px solid var(--bp-line);border-radius:14px;background:color-mix(in srgb,var(--bp-ink) 4%,var(--bp-bg))}
.bp-mz-now .bp-tcard{background:color-mix(in srgb,var(--bp-ink) 8%,var(--bp-bg));border-color:color-mix(in srgb,var(--bp-ink) 20%,transparent);box-shadow:0 18px 36px -24px var(--bp-shadow)}
.bp-tc-h{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 16px;align-items:baseline}
.bp-tc-h h3{margin:0;font-size:23px;font-weight:600;line-height:1.15;overflow-wrap:anywhere}
.bp-tc-h p{margin:0;font-size:13px;line-height:1.4;color:var(--bp-muted)}
.bp-tc-time{text-align:right;font-size:16px;font-weight:600;color:var(--tone,var(--bp-ink))}
.bp-tc-late{text-align:right;font-size:12.5px;font-weight:600;line-height:1.45;color:var(--tone)}
.bp-tc-pr{margin:16px 0 0}
.bp-tc-pr>div{display:flex;gap:3px}.bp-tc-pr i{height:4px;border-radius:2px;background:var(--st)}
.bp-tc-pr p{display:flex;flex-wrap:wrap;gap:2px 14px;margin:8px 0 0;font-size:12.5px;color:var(--bp-muted)}
.bp-tcard>.bp-guests{flex:1;align-content:start}
.bp-tcard [data-st=served]{--st:color-mix(in srgb,var(--bp-muted) 60%,transparent)}.bp-tcard [data-st=ready]{--st:var(--bp-ok)}.bp-tcard [data-st=prep]{--st:var(--bp-brass)}.bp-tcard [data-st=queue]{--st:color-mix(in srgb,var(--bp-ink) 18%,transparent)}
.bp-tc-pr span[data-st=ready]{color:var(--bp-ok);font-weight:600}
.bp-guest{margin-top:16px;padding-top:14px;border-top:1px solid var(--bp-line)}
.bp-guest h4{display:flex;justify-content:space-between;gap:12px;margin:0 0 4px;font:600 14px/1.4 var(--f-figtree),system-ui,sans-serif}.bp-guest h4 span{font-weight:400;font-size:12.5px;color:var(--bp-muted)}
.bp-gitems{list-style:none;margin:0;padding:0}
.bp-gitems li{display:grid;grid-template-columns:16px 26px minmax(0,1fr) auto 40px;gap:0 8px;align-items:center;min-height:34px;padding:4px 0;font-size:14px;line-height:1.3}
.bp-gitems .bp-q{min-width:0;color:var(--bp-ink);font-size:13px}.bp-gitems .bp-n{font-weight:500}
.bp-gitems small{display:block;font-size:12.5px;color:var(--bp-brass)}
.bp-gitems li:has(.bp-gi-b){min-height:52px}
.bp-gi-st{font-size:12.5px;color:var(--bp-muted);white-space:nowrap}.bp-gi-st[data-st=prep]{color:var(--bp-brass)}
.bp-gi-p{text-align:right;font-size:13px;color:var(--bp-muted)}
.bp-gitems li[data-st=served] :is(.bp-n,.bp-q){color:var(--bp-muted)}
.bp-gi-b{min-height:44px;margin:0;padding:0 14px;border:1px solid var(--bp-ok);border-radius:10px;background:transparent;color:var(--bp-ok);font-size:13px;font-weight:700;cursor:pointer;transition:background var(--d-press),color var(--d-press),transform var(--d-press)}
.bp-gi-b:active{transform:scale(.97)}
@media (hover:hover) and (pointer:fine){.bp-gi-b:hover{background:var(--bp-ok);color:var(--bp-bg)}}
.bp-tc-f{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:0 16px;margin-top:14px;padding-top:14px;border-top:1px solid var(--bp-line)}
.bp-tc-f span{font-size:13.5px;line-height:1.4}.bp-tc-f small{display:block;font-size:12.5px;color:var(--bp-muted)}
.bp-tc-total{font-size:26px;font-weight:600;line-height:1}
.bp-tc-a{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin-top:16px}
.bp-tc-a .bp-btn{min-height:48px}
.bp-tc-q{margin:16px 0 0;font-size:13px;line-height:1.45;color:var(--bp-muted)}.bp-tc-q strong{color:var(--bp-ink);font-weight:600}.bp-tc-q+.bp-tc-a{margin-top:10px}
.bp-hold{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;color:var(--bp-muted)}.bp-hold .bp-btn{margin-left:auto;color:var(--bp-ink);white-space:nowrap}
.bp-said p{position:fixed;left:50%;bottom:28px;z-index:70;display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100vw - 28px);margin:0;padding:13px 18px;border-radius:12px;font-size:14px;font-weight:600;color:var(--bp-bg);background:var(--bp-ink);box-shadow:0 18px 40px -14px var(--bp-shadow);transform:translateX(-50%);transition:opacity var(--d-ui) var(--bp-ease-out),transform var(--d-ui) var(--bp-ease-out)}
@starting-style{.bp-said p{opacity:0;transform:translate(-50%,10px)}}
.bp-mz h2:focus-visible,.bp-tcard h3:focus-visible{outline-offset:4px;border-radius:4px}
.bp-tender{margin-top:16px}.bp-tender p{margin:0 0 10px;font-size:13.5px;font-weight:600}
.bp-pay{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.bp-pay-b{flex-direction:column;gap:6px;padding:12px 4px;font-size:14px}.bp-pay-b>:first-child{font-size:21px}
.bp-tender-c{margin-top:8px;width:100%}

/* ---- historiales: pila de recibos ---- */
.bp-stack{list-style:none;margin:0;padding:0}
.bp-rcp{position:relative;margin-top:-10px;padding-bottom:10px;--g-radius:6px;overflow:hidden}
.bp-rcp:first-child{margin-top:0}
.bp-rcp-b{width:100%;min-height:54px;display:flex;align-items:center;gap:12px;padding:0 16px;background:transparent;border:0;color:var(--bp-ink);cursor:pointer;text-align:left;font-size:13px;position:relative;z-index:1}
.bp-rcp-ok{color:var(--bp-ok);font-weight:700;display:inline-flex;align-items:center;gap:5px;font-size:13px}
.bp-rcp-c{font-size:12.5px;color:var(--bp-ember);white-space:nowrap}
.bp-rcp-s{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--bp-muted)}
.bp-rcp-n{font-size:12px;color:var(--bp-muted);white-space:nowrap}
.bp-rcp-t{font-size:13px;white-space:nowrap}
.bp-rcp-tot{font-family:var(--f-fraunces),serif;font-size:19px;font-weight:600;color:var(--bp-ok)}
.bp-rcp-x{display:grid;grid-template-rows:0fr;clip-path:inset(0 0 100% 0);visibility:hidden;transition:grid-template-rows 420ms var(--bp-ease-out),clip-path 420ms var(--bp-ease-out),visibility 0s 420ms;position:relative;z-index:1}
.bp-rcp[data-open] .bp-rcp-x{grid-template-rows:1fr;clip-path:inset(0 0 0 0);visibility:visible;transition-delay:0s}
.bp-rcp-xi{overflow:hidden;min-height:0;padding:0 16px}
.bp-rcp-l{list-style:none;margin:4px 0 0;padding:8px 0;border-top:1px dashed var(--bp-line);display:flex;flex-direction:column;gap:6px}
.bp-rcp-l li{display:flex;gap:9px;align-items:baseline;font-size:13.5px}
.bp-rcp-l li b{margin-left:auto;font-size:13px}
.bp-rcp-f{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:6px 0 10px}

/* ---- carta ---- */
.bp-menu-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:14px}
.bp-search{flex:1 1 240px;max-width:360px;padding:0 14px;font-size:14px}
.bp-cats{display:flex;gap:6px;flex-wrap:wrap}
.bp-cat{padding:0 16px;border-radius:22px;border:1px solid var(--bp-line);background:transparent;color:var(--bp-muted);font-size:13px;font-weight:600;cursor:pointer;transition:background var(--d-ui),color var(--d-ui),border-color var(--d-ui)}
.bp-cat[aria-pressed=true]{background:color-mix(in srgb,var(--bp-ember) 22%,transparent);border-color:var(--bp-ember);color:var(--bp-ink)}
.bp-day{margin-bottom:14px}
.bp-dishes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.bp-dish{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;align-items:center;padding:10px 16px 10px 10px}
.bp-dish-ph{width:64px;height:64px;border-radius:8px;overflow:hidden;background:var(--bp-well);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.bp-dish-ph img{width:100%;height:100%;object-fit:cover;display:block}
.bp-dish-ph{position:relative}.bp-dish-ic{position:absolute;inset:0;margin:auto;color:var(--bp-ink);filter:drop-shadow(0 1px 3px #000)}.bp-dish-ph:has(.bp-dish-ic) img{filter:brightness(.55)}
.bp-dish-t{min-width:0;display:flex;flex-direction:column;gap:3px}
.bp-dish-t b{font-size:15.5px;font-weight:600;align-self:flex-start}
.bp-dish-t small{font-size:12.5px;color:var(--bp-muted)}
.bp-price{color:var(--bp-ember);font-weight:600}
.bp-dish.is-out .bp-dish-ph{filter:grayscale(1) brightness(.6)}
.bp-dish.is-out .bp-dish-t b{color:var(--bp-muted)}
.bp-dish-a{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.bp-step{display:inline-flex;align-items:center;border:1px solid var(--bp-line);border-radius:22px}
.bp-step button{width:44px;border:0;background:transparent;color:var(--bp-ink);font-size:18px;cursor:pointer}
.bp-step b{min-width:26px;text-align:center;color:var(--bp-brass)}

/* ---- responsive ---- */
@media (max-width:1100px){
  .bp-main{grid-template-columns:minmax(0,1fr);padding:14px 18px 56px;gap:14px}
  .bp-rail{position:static;max-height:none;overflow:visible}
  /* riel plegable (Rail.tsx): cerrado por defecto; abierto, las comandas van en fila sin riel ni pinza */
  .bp-rail-t{display:flex;width:100%;align-items:center;justify-content:space-between;min-height:44px;padding:0 4px;background:none;border:0;color:inherit;font:inherit;cursor:pointer}
  .bp-rail-t .bp-ch{transition:transform var(--d-ui,200ms)}.bp-rail-t[aria-expanded=true] .bp-ch{transform:rotate(180deg)}
  .bp-rail[data-fold] .bp-rail-list,.bp-rail[data-fold] .bp-rail-empty{display:none}
  .bp-rail .bp-bar{display:none}.bp-rail .bp-rail-list{margin-top:0}
  .bp-rail .bp-tk-wrap{padding-top:8px}.bp-rail .bp-tk-wrap::after{display:none}.bp-rail .bp-tk{padding-top:11px}
  .bp-rail-list{flex-direction:row;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x proximity}
  .bp-tk-wrap{min-width:236px;max-width:236px;scroll-snap-align:start}
  .bp-head{padding:10px 18px;gap:16px}.bp-tabs{padding:8px 18px 0}
  .bp-metrics{gap:18px}
  .bp-grid-2,.bp-cols,.bp-cols-fin{grid-template-columns:minmax(0,1fr)}
  .bp-band{margin:0 18px 12px}
  .bp-roles{grid-template-columns:repeat(2,minmax(0,1fr));margin:12px clamp(18px,5vw,64px) 0;width:auto;gap:14px}
  .bp-roles li{padding:0}
  .bp-form{margin-left:clamp(18px,5vw,64px)}
  .bp-lanes .bp-tkt-lines li{font-size:13px}
}
@media (min-width:641px) and (max-width:1100px){.bp-tabs-in{padding-inline:24px;animation:bpEdge 1s linear both;animation-timeline:scroll(self inline)}}
/* el desvanecido de los bordes solo existe si hay pestañas por desplazar: sin desborde, la línea de tiempo queda inactiva */
@keyframes bpEdge{from,to{-webkit-mask-image:linear-gradient(90deg,transparent,black 24px,black calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,transparent,black 24px,black calc(100% - 24px),transparent)}}
@media (max-width:900px){.bp-iso-wrap{display:none}.bp-flat{display:block}.bp-3d.on,.bp-sala.is-tall .bp-3d.on{height:300px;margin-bottom:12px}.bp-sheet{position:static;width:100%;margin-top:12px}}
@media (max-width:800px){
  .bp-head{flex-wrap:wrap;position:static}
  .bp-brandrow{flex:1}
  .bp-metrics{order:3;flex:1 1 100%;justify-content:space-between;gap:10px}
  .bp-who-t{display:none}
  .bp-tabs{top:0}
  .bp-title h1{font-size:28px}
  .bp-shift{grid-template-columns:1fr}
  .bp-gantt-in{min-width:840px}
}
@media (max-width:767px){
  .bp{--bp-seg-top:0px}
  .bp-lanes{grid-template-columns:minmax(0,1fr)}
  .bp-lane-col{display:none}.bp-lane-col[data-on]{display:block}
  .bp-seg{display:flex;gap:6px;position:sticky;top:var(--bp-seg-top);z-index:20;margin:0 0 12px;padding:6px;border-radius:12px;background:color-mix(in srgb,var(--bp-bg) 94%,transparent);border:1px solid var(--bp-line)}
  .bp-segb{--tone:var(--bp-muted);flex:1;min-height:44px;border:0;border-radius:8px;background:transparent;color:var(--bp-muted);font-size:13px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
  .bp-segb .bp-mono{font-size:12px;opacity:.85}
  .bp-segb[aria-selected=true]{background:color-mix(in srgb,var(--tone) 18%,transparent);color:var(--bp-ink);box-shadow:inset 0 -2px 0 var(--tone)}
  .bp-act,.bp-acts .bp-btn{flex:1 0 100%}
  .bp-cards-3{grid-template-columns:minmax(0,1fr)}
}
@media (min-width:641px) and (max-width:767px){.bp{--bp-seg-top:64px}}
@media (max-width:640px){
  .bp-tabs{position:fixed;top:auto;bottom:0;left:0;right:0;padding:0;z-index:60}
  .bp-tabs-in{width:100%;border-radius:0;border-width:1px 0 0;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bp-bg) 97%,transparent);overflow:visible;gap:2px}
  .bp-tab,.bp-tab-more{display:inline-flex;flex:1 1 0;min-width:0;flex-direction:column;justify-content:center;gap:2px;min-height:56px;padding:4px 2px;font-size:12px;line-height:1.1;position:relative}
  .bp-tab.is-more{display:none}
  .bp-ti{display:block}
  .bp-tl{max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .bp-tab .bp-badge{position:absolute;top:2px;right:calc(50% - 26px);min-width:18px;height:18px;padding:0 4px}
  .bp-main{padding:12px 14px 96px}
  .bp-wf{justify-content:flex-start;gap:8px}.bp-wf-c{flex-basis:64px}
  .bp-cards:not(.bp-cards-3){grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .bp-band{margin:0 14px 12px}
  .bp-sala{padding:14px}
  .bp-3d.on,.bp-sala.is-tall .bp-3d.on{height:250px}
  .bp-mscrim{display:flex;align-items:flex-end;position:fixed;inset:0;z-index:80;background:color-mix(in srgb,var(--bp-bg) 55%,transparent)}
  .bp-msheet{width:100%;padding:10px 14px calc(14px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;animation:bpSheetUp var(--bp-riel-dur) var(--bp-riel) both}
  .bp-mgrip{display:block;width:40px;height:4px;border-radius:2px;background:var(--bp-line);margin:0 auto 8px}
  .bp-mlist{list-style:none;margin:0;padding:0}
  .bp-mrow{width:100%;min-height:56px;display:flex;align-items:center;gap:14px;padding:0 8px;background:transparent;border:0;border-top:1px solid var(--bp-line);color:var(--bp-ink);font-size:15px;font-weight:600;cursor:pointer;text-align:left}
  .bp-mrow .bp-ti{display:block}
  .bp-mrow[aria-current=page]{color:var(--bp-ember)}
  .bp-mclose{width:100%;margin-top:8px;min-height:48px;border-radius:10px;border:1px solid var(--bp-line);background:var(--bp-surf);color:var(--bp-ink);font-size:14px;font-weight:600;cursor:pointer}
  .bp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .bp-kpis .bp-kpi:first-child{grid-column:1/-1}
  .bp-kpi{padding:16px}
  .bp-big{font-size:clamp(26px,8vw,34px)}
  .bp-ticker-g{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px}
  .bp-ticker{padding:12px 14px}
  .bp-alerts{margin-left:0}
  .bp-dish{grid-template-columns:56px minmax(0,1fr);padding:10px}.bp-dish-ph{width:56px;height:56px}.bp-dish-a{grid-column:1/-1;justify-content:flex-start}
  .bp-denoms{grid-template-columns:minmax(0,1fr)}
  .bp-row-z{grid-template-columns:1fr auto}
  .bp-row-z>.bp-zid{grid-column:1/-1}
  .bp-rcp-b{flex-wrap:wrap;gap:4px 10px;padding:8px 14px}
  .bp-rcp-s{flex:1 0 100%;order:5}
  .bp-mz-bar{margin-bottom:22px}.bp-mz-bar .bp-filters{flex-direction:column;gap:4px;width:100%}.bp-mz-bar .bp-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}.bp-mz-bar .bp-fchip{flex:none}.bp-mz-bar .bp-chips-l{display:none}.bp-mz-bar .bp-fchip{padding:0 10px}.bp-said p{bottom:calc(84px + env(safe-area-inset-bottom))}
  .bp-tcard{padding:18px 16px}.bp-mz-h p{display:none}
  .bp-pane{padding:16px}
  .bp-row{padding:12px 14px}
  .bp-stat-trio{flex-wrap:wrap}
  /* acceso: foto apaisada anclada abajo, riel como cabecera y comandas 2×2 sin ganchos */
  .bp-login{padding:20px 0 32px}
  .bp-lg-bg{top:auto;bottom:0;height:46vh;background-position:50% 62%;-webkit-mask-image:linear-gradient(to bottom,transparent,black 35%);mask-image:linear-gradient(to bottom,transparent,black 35%)}
  .bp-lg-bg::after{display:none}
  .bp-lg-rail{aspect-ratio:1600/160;background-image:${BP_READY.riel ? img(BP.rielM) : 'none'}}
  .bp-roles{margin:12px 16px 0;gap:12px}
  .bp-role{min-height:128px;padding:12px 10px}
  .bp-role b{font-size:22px}
  .bp-form{margin:18px 16px 0;width:auto}
  .bp-login-hint{margin-inline:16px;border-radius:10px;background:color-mix(in srgb,var(--bp-bg) 88%,transparent)}
  .bp-login-top,.bp-login-h,.bp-login-hint{padding-inline:16px}
  .bp-live{gap:24px;margin-left:16px;padding:12px 16px;max-width:calc(100% - 32px)}
  .bp-live dd{font-size:30px}
}
@media (max-width:360px){.bp-roles{grid-template-columns:minmax(0,1fr)}.bp-role{min-height:0}}
@media (max-width:359px){.bp-head{gap:10px;padding:12px 14px}.bp-brand{font-size:19px;letter-spacing:.12em}.bp-brandrow{gap:8px}}
@keyframes bpSheetUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}

/* ---- movimiento reducido: sin traslación ni clip-path; solo opacidad en 150 ms (tickets nuevos y hojas) ---- */
@media (prefers-reduced-motion:reduce){
  .bp *,.bp *::before,.bp *::after{transition:none!important}
  .bp-boot .bp-in,.bp-print,.bp-login[data-play] .bp-roles li{animation:bpFade 150ms both!important}
  .bp-msheet{animation:bpFade 150ms both!important}
  .bp-boot .bp-draw,.bp-boot .bp-area,.bp-boot .bp-wf-bar,.bp-sk,.bp-strike.is-just path{animation:none!important}
  .bp-card.bp-out{animation:none!important}
  [data-pulse]{animation:none!important}
  .bp-rcp-x{clip-path:none!important}
}
`
