/* Заставка при запуске: логотип, джингл из sound.js, фото и титры */
const CREDITS = `<p><span>Спонсоры</span><b>Ванкувер, @M000UR</b></p>
<p><span>Создатели интерфейса</span><b>@Kopurable, @uollex</b></p>
<p><span>Создатель идей и механики</span><b>@yaneznam</b></p>`;

const Splash = (() => {
  let timer=null, soundOn=()=>true, kit=null, started=false;
  const el=()=>document.getElementById('splash');
  const visible=()=>!el().hidden;
  function hide(){clearTimeout(timer);el().hidden=true;}
  function play(){
    if(started)return; started=true; el().classList.add('go');
    if(soundOn()&&kit){try{kit.ac.resume();Sound.apply();kit.intro();}catch(e){}}
    timer=setTimeout(hide,6500);
  }
  function show(){
    clearTimeout(timer); started=false; const s=el(); s.classList.remove('go'); s.hidden=false;
    kit=Sound.get();
    /* где автозвук разрешён (Android-приложение) — стартуем сами, иначе ждём касания */
    if(kit){kit.ac.resume().catch(()=>{});setTimeout(()=>{if(visible()&&kit.ac.state==='running')play();},250);}
  }
  function init(sound){
    soundOn=sound;
    el().onclick=()=>{ if(!started)play(); else hide(); };
    document.addEventListener('keydown',e=>{if(visible()&&(e.code==='Space'||e.key==='Enter'||e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();el().onclick();}},true);
    document.getElementById('splashcredits').innerHTML=CREDITS;
    show();
  }
  return {init,show,hide,visible};
})();
