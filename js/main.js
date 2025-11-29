// ELEMENTS
const passwordBox = document.getElementById('passwordBox');
const lengthRange = document.getElementById('lengthRange');
const lengthValue = document.getElementById('lengthValue');

const optUpper = document.getElementById('optUpper');
const optLower = document.getElementById('optLower');
const optNumbers = document.getElementById('optNumbers');
const optSymbols = document.getElementById('optSymbols');
const optAvoidAmbiguous = document.getElementById('optAvoidAmbiguous');

const generateBtn = document.getElementById('generateBtn');
const generateMultiBtn = document.getElementById('generateMultiBtn');
const multiCount = document.getElementById('multiCount');

const copyBtn = document.getElementById('copyBtn');
const toggleShowBtn = document.getElementById('toggleShowBtn');

const resultsList = document.getElementById('resultsList');
const historyList = document.getElementById('historyList');

const errorRow = document.getElementById('errorRow');
const strengthFill = document.getElementById('strengthFill');
const strengthLabel = document.getElementById('strengthLabel');
const entropyBits = document.getElementById('entropyBits');

const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const exportBtn = document.getElementById('exportBtn');
const toast = document.getElementById('toast');

const themeToggle = document.getElementById('themeToggle');

// CHAR SETS
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+[]{}<>?/|-=";
const AMBIGUOUS = "0OIl1";

const HISTORY_KEY = "pw_history";
const THEME_KEY = "pw_theme";

// util
function shuffle(s){ return [...s].sort(()=>Math.random()-0.5).join(''); }
function showToast(msg="Copied"){ toast.textContent = msg; toast.classList.add('show'); setTimeout(()=>toast.classList.remove('show'),1400); }
async function copyToClipboard(text){
  try{ await navigator.clipboard.writeText(text); showToast("Copied"); }
  catch(e){ // fallback
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); showToast("Copied"); }catch(err){ showToast("Copy failed"); }
    document.body.removeChild(ta);
  }
}

// pool
function getPool(){
  let pool = "";
  if(optUpper.checked) pool += UPPER;
  if(optLower.checked) pool += LOWER;
  if(optNumbers.checked) pool += NUMS;
  if(optSymbols.checked) pool += SYMBOLS;
  if(optAvoidAmbiguous.checked) pool = [...pool].filter(ch=>!AMBIGUOUS.includes(ch)).join('');
  return pool;
}

// generate
function generatePassword(len){
  const pool = getPool();
  if(pool.length === 0){ errorRow.textContent = "Please select at least one character type!"; return ""; }
  errorRow.textContent = "";
  let pw = "";
  for(let i=0;i<len;i++) pw += pool[Math.floor(Math.random()*pool.length)];
  return shuffle(pw);
}

// strength
function calculateEntropy(len,poolSize){ return Math.round(len * Math.log2(Math.max(1,poolSize))); }
function updateStrength(len,poolSize){
  const bits = calculateEntropy(len,poolSize);
  entropyBits.textContent = `${bits} bits`;
  if(bits < 40){ strengthLabel.textContent="Very Weak"; strengthFill.style.width="20%"; strengthFill.style.background="#ff6b6b"; }
  else if(bits < 60){ strengthLabel.textContent="Weak"; strengthFill.style.width="40%"; strengthFill.style.background="#ffa94d"; }
  else if(bits < 90){ strengthLabel.textContent="Good"; strengthFill.style.width="70%"; strengthFill.style.background="#ffd166"; }
  else { strengthLabel.textContent="Strong"; strengthFill.style.width="100%"; strengthFill.style.background="#06d6a0"; }
}

// results item
function createResultItem(pw){
  const item = document.createElement('div'); item.className='result-item';
  const left = document.createElement('div'); left.textContent = pw; left.style.wordBreak='break-all';
  const right = document.createElement('div'); right.style.display='flex'; right.style.gap='8px';

  const cBtn = document.createElement('button'); cBtn.innerHTML = '<i class="fa-solid fa-copy"></i>'; cBtn.title='Copy'; cBtn.onclick = ()=> copyToClipboard(pw);
  const sBtn = document.createElement('button'); sBtn.innerHTML = '<i class="fa-solid fa-bookmark"></i>'; sBtn.title='Save'; sBtn.onclick = ()=> saveToHistory(pw);

  right.append(cBtn,sBtn);
  item.append(left,right);
  return item;
}

// generate & show
function generateAndShow(count=1){
  const len = Number(lengthRange.value);
  const pool = getPool();
  if(pool.length === 0) return;
  resultsList.innerHTML = "";
  for(let i=0;i<count;i++){
    const pw = generatePassword(len);
    if(!pw) continue;
    if(i===0) passwordBox.value = pw;
    resultsList.appendChild(createResultItem(pw));
  }
  updateStrength(len,pool.length);
}

// history
function loadHistory(){ return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); }
function saveHistory(arr){ localStorage.setItem(HISTORY_KEY, JSON.stringify(arr)); renderHistory(); }
function saveToHistory(pw){ if(!pw) return; let h = loadHistory(); h = h.filter(x=>x!==pw); h.unshift(pw); if(h.length>30) h.pop(); saveHistory(h); showToast("Saved"); }
function renderHistory(){
  const hist = loadHistory(); historyList.innerHTML = "";
  if(hist.length===0){ historyList.innerHTML = `<div class="history-item" style="opacity:.7">No saved passwords yet</div>`; return; }
  hist.forEach((pw,i)=>{
    const row = document.createElement('div'); row.className='history-item';
    const left = document.createElement('div'); left.textContent = pw; left.style.wordBreak='break-all';
    const right = document.createElement('div'); right.style.display='flex'; right.style.gap='8px';
    const c = document.createElement('button'); c.innerHTML='<i class="fa-solid fa-copy"></i>'; c.onclick = ()=> copyToClipboard(pw);
    const d = document.createElement('button'); d.innerHTML='<i class="fa-solid fa-trash"></i>'; d.onclick = ()=> { hist.splice(i,1); saveHistory(hist); };
    right.append(c,d); row.append(left,right); historyList.appendChild(row);
  });
}

// export
function exportHistory(){
  const h = loadHistory(); if(h.length===0) return showToast("Nothing to export");
  const blob = new Blob([h.join("\n")],{type:'text/plain'}); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'passwords.txt'; a.click(); URL.revokeObjectURL(url);
}

// theme
function applyTheme(saved){
  const isDark = saved === 'dark' || (saved===null && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if(isDark){ document.documentElement.setAttribute('data-theme','dark'); themeToggle.checked = true; } else { document.documentElement.removeAttribute('data-theme'); themeToggle.checked = false; }
}
function initTheme(){ applyTheme(localStorage.getItem(THEME_KEY)); }

// events
lengthRange.oninput = ()=>{ lengthValue.textContent = lengthRange.value; updateStrength(Number(lengthRange.value), getPool().length); };
generateBtn.onclick = ()=> generateAndShow(1);
generateMultiBtn.onclick = ()=> { const count = Math.max(1, Math.min(20, Number(multiCount.value) || 1)); generateAndShow(count); };
copyBtn.onclick = ()=> { if(!passwordBox.value) return showToast("Nothing to copy"); copyToClipboard(passwordBox.value); };

// toggle show/hide using data-hidden attribute
toggleShowBtn.onclick = () => {
    const isHidden = passwordBox.type === "password";

    if (isHidden) {
        // Show the password
        passwordBox.type = "text";
        toggleShowBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        // Hide the password
        passwordBox.type = "password";
        toggleShowBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }
};


clearHistoryBtn.onclick = ()=> { if(confirm("Clear saved history?")){ localStorage.removeItem(HISTORY_KEY); renderHistory(); } };
exportBtn.onclick = exportHistory;
themeToggle.onchange = ()=> { const mode = themeToggle.checked ? 'dark' : 'light'; localStorage.setItem(THEME_KEY, mode); applyTheme(mode); };

// init
function init(){
  lengthValue.textContent = lengthRange.value;
  renderHistory();
  initTheme();
  passwordBox.value = ""; // ensure empty on load
  passwordBox.setAttribute('data-hidden','false'); // visible by default
  passwordBox.type = "password";  
toggleShowBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';  // Eye = means password is hidden
passwordBox.setAttribute("data-hidden", "true");

}
init();
