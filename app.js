window.addEventListener("error", e => {
  try {
    /^Script error/i.test(e.message || "") ? e.preventDefault() : console.warn(e.message);
  } catch {}
});
window.addEventListener("unhandledrejection", e => {
  try {
    e.preventDefault();
  } catch {}
});

let _tt;
function toast(msg) {
  try {
    let t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(_tt);
    _tt = setTimeout(() => t.classList.remove("on"), 2200);
  } catch {}
}

function say(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch {
    toast("النطق غير مدعوم في متصفحك");
  }
}

const START = "2026-11-30";
const ROOM = "SprechrundeFes-q4m8x2";
const TOPICS = [
  {
    de: "Arbeit und Beruf",
    ar: "العمل والمهنة",
    q: [
      "Was ist dir bei einem Job wichtiger: Gehalt oder Zufriedenheit? Warum?",
      "Welche Vor- und Nachteile hat Teamarbeit deiner Meinung nach?",
      "Wie stellst du dir deinen idealen Arbeitsalltag vor?"
    ]
  },
  {
    de: "Umweltschutz im Alltag",
    ar: "حماية البيئة في الحياة اليومية",
    q: [
      "Was kann jeder Einzelne für den Umweltschutz tun?",
      "Sollte der Staat umweltschädliche Produkte teurer machen? Warum (nicht)?",
      "Welche Gewohnheiten möchtest du ändern, um nachhaltiger zu leben?"
    ]
  },
  {
    de: "Soziale Medien: Segen oder Fluch?",
    ar: "وسائل التواصل: نعمة أم نقمة؟",
    q: [
      "Welche Chancen und Risiken siehst du bei sozialen Medien?",
      "Sollten Kinder unter 14 soziale Medien nutzen dürfen? Warum (nicht)?",
      "Wie beeinflussen soziale Medien unsere Beziehungen?"
    ]
  },
  {
    de: "Stadt oder Land?",
    ar: "المدينة أم الريف؟",
    q: [
      "Wo lebst du lieber, in der Stadt oder auf dem Land? Begründe deine Meinung.",
      "Welche Probleme gibt es in großen Städten?",
      "Wie könnte man das Leben auf dem Land attraktiver machen?"
    ]
  },
  {
    de: "Studieren im Ausland",
    ar: "الدراسة في الخارج",
    q: [
      "Was spricht für und was gegen ein Studium im Ausland?",
      "Welche Schwierigkeiten kann man im Ausland erwarten?",
      "Wie wichtig sind Sprachkenntnisse für den Erfolg im Studium?"
    ]
  },
  {
    de: "Gesundheit und Lebensstil",
    ar: "الصحة ونمط الحياة",
    q: [
      "Was bedeutet für dich ein gesundes Leben?",
      "Warum fällt es vielen Menschen schwer, sich gesund zu ernähren?",
      "Sollte Sport in der Schule Pflicht bleiben? Warum (nicht)?"
    ]
  },
  {
    de: "Digitalisierung und Technik",
    ar: "الرقمنة والتقنية",
    q: [
      "Wie hat die Technik dein tägliches Leben verändert?",
      "Welche Gefahren birgt künstliche Intelligenz deiner Meinung nach?",
      "Wird Technik uns in Zukunft mehr helfen oder mehr abhängig machen?"
    ]
  },
  {
    de: "Zusammenleben und Integration",
    ar: "التعايش والاندماج",
    q: [
      "Was ist wichtig, damit Menschen aus verschiedenen Kulturen gut zusammenleben?",
      "Welche Rolle spielt die Sprache bei der Integration?",
      "Was kann man tun, um Vorurteile abzubauen?"
    ]
  },
  {
    de: "Konsum und Werbung",
    ar: "الاستهلاك والإعلان",
    q: [
      "Lässt du dich von Werbung beeinflussen? Gib ein Beispiel.",
      "Brauchen wir wirklich so viele Dinge, wie wir kaufen?",
      "Sind Online-Einkäufe besser als Einkäufe im Geschäft? Warum (nicht)?"
    ]
  },
  {
    de: "Reisen und Tourismus",
    ar: "السفر والسياحة",
    q: [
      "Welche Vor- und Nachteile hat der Massentourismus?",
      "Reist du lieber organisiert oder auf eigene Faust? Warum?",
      "Was kann man auf Reisen über andere Kulturen lernen?"
    ]
  },
  {
    de: "Homeoffice und Zukunft der Arbeit",
    ar: "العمل عن بعد ومستقبل العمل",
    q: [
      "Würdest du lieber im Homeoffice oder im Büro arbeiten? Warum?",
      "Welche Berufe werden in Zukunft wichtiger, welche verschwinden?",
      "Wie wichtig ist dir eine ausgeglichene Work-Life-Balance?"
    ]
  },
  {
    de: "Medien und Nachrichten",
    ar: "الإعلام والأخبار",
    q: [
      "Wie informierst du dich über aktuelle Ereignisse?",
      "Wie erkennt man Falschmeldungen im Internet?",
      "Haben Medien zu viel Einfluss auf die Meinung der Menschen?"
    ]
  }
];

const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;"
}[ch]));

function ls(key, val) {
  try {
    if (val === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, val);
  } catch {
    return null;
  }
}

function copyText(text, btn) {
  try {
    navigator.clipboard.writeText(text).then(() => {
      if (btn) btn.textContent = "تم النسخ ✓";
    }, () => {
      prompt("انسخ النص:", text);
    });
  } catch {
    prompt("انسخ النص:", text);
  }
}

const ACC_KEY = "sg_accounts";
const dbKey = id => "sg_db_" + id;

function loadAccounts() {
  try {
    const a = JSON.parse(ls(ACC_KEY) || "[]");
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}

function saveAccounts(list) {
  try {
    localStorage.setItem(ACC_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function updateAccount(id, patch) {
  const list = loadAccounts();
  const a = list.find(x => x.id === id);
  if (a) {
    Object.assign(a, patch);
    saveAccounts(list);
  }
}

function loadDB(acc) {
  let d = null;
  try { d = JSON.parse(ls(dbKey(acc.id)) || "null"); } catch {}
  if (!d || !Array.isArray(d.members)) d = { members: [], msgs: {} };
  d.msgs = d.msgs || {};
  d.me = acc.id;
  if (!d.members.some(m => m.id === acc.id)) {
    d.members.push({
      id: acc.id,
      name: acc.name,
      level: acc.level,
      about: "",
      created_at: new Date(acc.created || Date.now()).toISOString(),
      ph: ""
    });
  }
  return d;
}

let DB = { members: [], me: null, msgs: {} };

function save() {
  try {
    if (!DB.me) return;
    DB.v = 3;
    DB.ts = Date.now();
    localStorage.setItem(dbKey(DB.me), JSON.stringify(DB));
  } catch {
    if (!save.w) {
      save.w = 1;
      alert("تعذر حفظ بياناتك (المساحة ممتلئة أو التخزين محظور). انسخ نسخة احتياطية الآن.");
    }
  }
}

const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const nkey = s => String(s).trim().replace(/\s+/g, " ").toLowerCase();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function hp(str) {
  let h1 = 3735928559, h2 = 1103547991;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const sorted = () => DB.members.slice().sort((a, b) =>
  a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.id < b.id ? -1 : 1
);
const findName = name => DB.members.find(m => nkey(m.name) === nkey(name));
const hue = name => "hsl(" + (parseInt(hp(name).slice(0, 4), 36) % 360) + ",45%,48%)";
const OKPIC = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;

function av(user, size) {
  const style = "background:" + hue(user.name) + (size ? ";width:" + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.43) + "px" : "");
  const inner = user.pic && OKPIC.test(user.pic)
    ? '<img alt="" src="' + user.pic + '">'
    : esc([...user.name][0] || "?");
  return '<i class="av" style="' + style + '">' + inner + "</i>";
}

function pickPic(cb) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 160;
      const side = Math.min(img.width, img.height);
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
      URL.revokeObjectURL(url);
      cb(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => alert("تعذر قراءة الصورة، جرّب صورة أخرى.");
    img.src = url;
  };
  input.click();
}

function cfg() {
  return { start: (DB.cfg && DB.cfg.start) || START };
}

const randHex = n => {
  try {
    return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return Array.from({ length: n }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0")).join("");
  }
};

async function hashPass(pass, salt) {
  try {
    if (window.crypto && crypto.subtle) {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
      const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(salt), iterations: 100000, hash: "SHA-256" }, key, 256);
      return "p:" + Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
    }
  } catch {}
  return "h:" + hp(salt + "|" + pass);
}

async function checkPass(acc, pass) {
  const h = String(acc.hash || "").startsWith("h:") ? "h:" + hp(acc.salt + "|" + pass) : await hashPass(pass, acc.salt);
  return h === acc.hash;
}

function restoreBackup(confirmMsg) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.onchange = () => {
    const f = input.files[0];
    if (!f) return;
    f.text().then(txt => {
      try {
        const p = JSON.parse(txt);
        const a = p.acc, d = p.db;
        if (!a || !a.id || !a.name || !a.salt || !a.hash || !d || !Array.isArray(d.members)) throw 0;
        const list = loadAccounts();
        if (list.some(x => x.id !== a.id && nkey(x.name) === nkey(a.name))) {
          alert("يوجد حساب آخر بنفس الاسم على هذا الجهاز.");
          return;
        }
        if (confirmMsg && !confirm(confirmMsg)) return;
        const next = list.filter(x => x.id !== a.id);
        next.push({
          id: String(a.id),
          name: String(a.name).slice(0, 20),
          level: a.level === "B2" ? "B2" : "B1",
          salt: String(a.salt),
          hash: String(a.hash),
          created: +a.created || Date.now()
        });
        saveAccounts(next);
        localStorage.setItem(dbKey(a.id), JSON.stringify(d));
        ls("sg_me", String(a.id));
        location.reload();
      } catch {
        alert("الملف غير صالح.");
      }
    });
  };
  input.click();
}

function showAuth(initialMsg) {
  $("#auth").classList.remove("hide");
  const body = $("#aBody");
  const go = $("#aGo");
  const sw = $("#aSwitch");
  const lk = $("#aLink");
  const msg = $("#aMsg");
  const setMsg = (txt, ok) => {
    msg.textContent = txt || "";
    msg.style.color = ok ? "#008069" : "#d7263d";
  };
  const lab = '<label style="display:block;margin-top:12px">';
  let mode = loadAccounts().length ? "login" : "signup";

  function render() {
    setMsg("");
    lk.classList.remove("hide");
    lk.disabled = false;
    lk.textContent = "استعادة حساب من نسخة احتياطية";
    if (mode === "login") {
      $("#aT").textContent = "تسجيل الدخول";
      body.innerHTML =
        lab + 'الاسم</label><input id="aName" maxlength="20" autocomplete="username">' +
        lab + 'كلمة السر</label><input id="aPass" type="password" autocomplete="current-password">';
      go.textContent = "دخول";
      sw.textContent = "إنشاء حساب جديد";
    } else {
      $("#aT").textContent = "إنشاء حساب";
      body.innerHTML =
        lab + 'اسمك</label><input id="aName" maxlength="20" autocomplete="username">' +
        lab + 'مستواك في الألمانية</label><select id="aLevel"><option>B1</option><option>B2</option></select>' +
        lab + 'كلمة السر</label><input id="aPass" type="password" autocomplete="new-password">';
      go.textContent = "إنشاء الحساب";
      sw.textContent = "لدي حساب بالفعل؟ تسجيل الدخول";
    }
  }

  sw.onclick = () => {
    mode = mode === "login" ? "signup" : "login";
    render();
  };
  lk.onclick = () => restoreBackup("");
  render();

  let busy = false;
  go.onclick = async () => {
    if (busy) return;
    busy = true;
    go.disabled = true;
    try {
      const name = ($("#aName").value || "").trim().replace(/\s+/g, " ");
      const pass = $("#aPass").value || "";
      const list = loadAccounts();
      if (mode === "login") {
        if (!name || !pass) throw { msg: "اكتب الاسم وكلمة السر." };
        const acc = list.find(a => nkey(a.name) === nkey(name));
        if (!acc) throw { msg: "لا يوجد حساب بهذا الاسم على هذا الجهاز. أنشئ حساباً جديداً." };
        if (!(await checkPass(acc, pass))) throw { msg: "كلمة السر غير صحيحة." };
        ls("sg_me", acc.id);
        location.reload();
        return;
      }
      if (name.length < 2 || name.length > 20) throw { msg: "الاسم من حرفين إلى 20 حرفاً." };
      if (list.some(a => nkey(a.name) === nkey(name))) throw { msg: "هذا الاسم مستعمل على هذا الجهاز، اختر اسماً آخر." };
      if (pass.length < 4) throw { msg: "كلمة السر 4 أحرف على الأقل." };
      const level = $("#aLevel").value === "B2" ? "B2" : "B1";
      const salt = randHex(16);
      const acc = { id: "a" + uid(), name, level, salt, hash: await hashPass(pass, salt), created: Date.now() };
      list.push(acc);
      if (!saveAccounts(list)) throw { msg: "تعذر الحفظ على هذا الجهاز (التخزين محظور أو ممتلئ)." };
      DB = loadDB(acc);
      save();
      ls("sg_me", acc.id);
      location.reload();
      return;
    } catch (err) {
      setMsg((err && err.msg) || "حدث خطأ، حاول مرة أخرى.");
    }
    busy = false;
    go.disabled = false;
  };

  body.addEventListener("keydown", ev => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      go.click();
    }
  });
  if (initialMsg) setMsg(initialMsg);
}

function showEdit(me) {
  $("#main").classList.add("hide");
  $("#reg").classList.remove("hide");
  let pic = me.pic || "";
  const drawPic = () => {
    $("#fPic").innerHTML =
      av({ name: me.name, pic }, 96) +
      '<div class="two" style="width:100%"><button class="btn ghost" id="pUp">📷 اختر صورة</button>' +
      (pic ? '<button class="btn ghost" id="pDel">حذف الصورة</button>' : "") +
      "</div>";
    $("#pUp").onclick = () => pickPic(s => { pic = s; drawPic(); });
    if (pic) $("#pDel").onclick = () => { pic = ""; drawPic(); };
  };
  drawPic();
  $("#fName").value = me.name;
  $("#fLevel").value = me.level;
  $("#fAbout").value = me.about || "";
  $("#fCancel").onclick = () => {
    $("#reg").classList.add("hide");
    $("#main").classList.remove("hide");
  };
  $("#fSave").onclick = () => {
    const nm = $("#fName").value.trim().replace(/\s+/g, " ");
    if (!nm) {
      alert("اكتب اسمك");
      return;
    }
    const dup = findName(nm);
    if (dup && dup.id !== me.id) {
      alert("هذا الاسم مستعمل.");
      return;
    }
    me.name = nm;
    me.level = $("#fLevel").value;
    me.about = $("#fAbout").value.trim();
    me.pic = pic;
    save();
    updateAccount(me.id, { level: me.level });
    location.reload();
  };
}

function showMain(members, me) {
  $("#main").classList.remove("hide");
  const topicCount = TOPICS.length;
  const idx = todayDI();
  const topicOf = d => TOPICS[d % topicCount];
  const todayTopic = topicOf(idx);

  $("#topic").innerHTML = esc(todayTopic.de) + "<small>" + esc(todayTopic.ar) + "</small>";
  $("#qs").innerHTML = '<div class="q" style="direction:rtl;text-align:right">🔒 الأسئلة تُسحب أثناء المكالمة</div>';

  let daysHtml = "";
  for (let d = idx; d < idx + 30; d++) {
    const label = d === idx ? "اليوم" : d === idx + 1 ? "غداً" : "بعد " + (d - idx) + " أيام";
    daysHtml += '<div class="day' + (d === idx ? " today" : "") + '"><span>' + label + '</span><span class="de small">' + esc(topicOf(d).de) + "</span></div>";
  }
  $("#days").innerHTML = daysHtml;

  $("#memT").textContent = "الأعضاء (" + members.length + ")";
  $("#mems").innerHTML = members.map(m =>
    '<div class="mem" style="display:flex;gap:10px;align-items:center">' +
    av(m, 40) +
    "<div><b>" + esc(m.name) + '</b> <span class="lv">' + esc(m.level) + "</span>" +
    (m.id !== me.id ? ' <button class="del" data-id="' + esc(m.id) + '" style="border:0;background:none;color:#d7263d;font-weight:700">حذف</button>' : "") +
    '<div class="small">' + esc(m.about || "") + "</div></div></div>"
  ).join("");

  document.querySelectorAll("#mems .del").forEach(btn => {
    btn.onclick = () => {
      if (confirm("حذف هذا العضو من القائمة؟")) {
        DB.members = DB.members.filter(v => v.id !== btn.dataset.id);
        save();
        location.reload();
      }
    };
  });

  $("#mAdd").onclick = () => {
    const nm = $("#mName").value.trim().replace(/\s+/g, " ");
    if (!nm) {
      alert("اكتب اسم العضو");
      return;
    }
    if (findName(nm)) {
      alert("هذا الاسم موجود.");
      return;
    }
    DB.members.push({
      id: uid(),
      name: nm,
      level: $("#mLevel").value,
      about: "",
      created_at: new Date().toISOString(),
      ph: ""
    });
    save();
    location.reload();
  };

  $("#edit").onclick = () => showEdit(me);
  $("#out").onclick = () => {
    try {
      localStorage.removeItem("sg_me");
    } catch {}
    location.reload();
  };

  let refreshChat = () => {}, refreshCall = () => {};
  const titles = {
    Today: "اليوم",
    Call: "المكالمة",
    Chat: "الدردشة العامة",
    Words: "كلماتي",
    Set: "الإعدادات"
  };
  const tabs = ["Today", "Call", "Chat", "Words", "Set"];

  function setTab(t) {
    if (!titles[t]) t = "Today";
    ls("sg_tab", t);
    try {
      if (window.scrollTo) window.scrollTo(0, 0);
    } catch {}
    tabs.forEach(v => $("#t" + v).classList.toggle("hide", v !== t));
    document.querySelectorAll(".nav button").forEach(v => v.classList.toggle("on", v.dataset.t === t));
    $("#barT").textContent = titles[t];
    if (t === "Call") refreshCall();
    if (t === "Chat") {
      refreshChat();
      setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 80);
    }
  }

  document.querySelectorAll(".nav button").forEach(b => (b.onclick = () => setTab(b.dataset.t)));
  document.querySelectorAll("[data-go]").forEach(b => (b.onclick = () => setTab(b.dataset.go)));

  const hr = new Date().getHours();
  const greetWord = hr < 12 ? "صباح الخير" : hr < 17 ? "طاب يومك" : "مساء الخير";
  $("#greet").textContent = greetWord + " " + me.name + " 👋";
  $("#meRow").innerHTML =
    av(me, 56) +
    '<div class="t" style="border:0"><b style="font-size:19px">' + esc(me.name) + '</b> <span class="lv">' + esc(me.level) +
    '</span><div class="l2">' + (esc(me.about || "") || "اضغط على الصورة 📷 لتغيير صورتك") + "</div></div>";

  const avEl = $("#meRow .av");
  avEl.style.cursor = "pointer";
  avEl.onclick = () => pickPic(p => {
    me.pic = p;
    save();
    location.reload();
  });

  try { initSettings(); } catch {}
  try { initWords(me); } catch {}
  try { drawProg(me); } catch {}
  try { initBoard(me); } catch {}
  try { refreshChat = initChat(me); } catch {}
  try { refreshCall = initCall(me); } catch {}
  try { setTab(ls("sg_tab") || "Today"); } catch {
    try { setTab("Today"); } catch {}
  }

  function tickHero() {
    const st = callState();
    const min = maMin();
    const alerts = { 1170: "بعد 30 دقيقة", 1195: "بعد 5 دقائق", 1200: "الآن! ادخل" };
    const key = maDay() + min;
    if (!isWE() && alerts[min] && ls("sg_nt") !== key) {
      ls("sg_nt", key);
      toast("📞 المكالمة تبدأ " + alerts[min]);
      try {
        if (Notification.permission === "granted") {
          new Notification("Sprechrunde 📞", "المكالمة تبدأ " + alerts[min]);
        }
      } catch {}
    }
    const live = window.__live || 0;
    $("#cd").textContent = live
      ? "🔴 " + live + " غرفة صوتية مفتوحة الآن (اضغط للانضمام)"
      : st.we
        ? "🌴 Wochenende – عطلة · يمكنك مع ذلك إنشاء غرفة صوتية"
        : "الموعد المقترح للمكالمة 20:00–21:15 بتوقيت المغرب · أو أنشئ غرفتك الآن";
  }

  tickHero();
  setInterval(tickHero, 20000);
  $(".hero").onclick = () => setTab("Call");
}

const dk = d => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function initSettings() {
  $("#ics").onclick = () => {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Sprechrunde//AR",
      "BEGIN:VEVENT",
      "UID:sprechrunde-daily@sprechrunde",
      "DTSTAMP:20261101T000000Z",
      "DTSTART;TZID=Africa/Casablanca:20261130T200000",
      "DTEND;TZID=Africa/Casablanca:20261130T211500",
      "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
      "SUMMARY:Sprechrunde - مكالمة الألمانية",
      "BEGIN:VALARM",
      "TRIGGER:-PT30M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Sprechrunde um 20:00",
      "END:VALARM",
      "BEGIN:VALARM",
      "TRIGGER:-PT5M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Sprechrunde in 5 min",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
    a.download = "sprechrunde.ics";
    a.click();
    try { Notification.requestPermission(); } catch {}
    alert("تم تنزيل ملف التقويم: افتحه واضغط «إضافة» ليصلك تذكير قبل المكالمة بنصف ساعة من الاثنين إلى الجمعة.");
  };

  $("#dk").onclick = () => {
    const on = document.body.classList.toggle("dk");
    ls("sg_dk", on ? "1" : "0");
    toast(on ? "🌙 الوضع الليلي مفعّل" : "☀️ الوضع النهاري");
  };

  $("#bk").onclick = () => {
    const acc = loadAccounts().find(a => a.id === DB.me);
    if (!acc) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ v: 3, acc, db: DB })], { type: "application/json" }));
    a.download = "sprechrunde-" + dk(new Date()) + ".json";
    a.click();
    ls("sg_bk", String(Date.now()));
    toast("تم حفظ النسخة الاحتياطية ✓");
  };

  $("#rs").onclick = () => restoreBackup("سيُستبدل ما على هذا الجهاز لهذا الحساب بالنسخة. متابعة؟");
}

const CS = 1200, CE = 1275;

function maMin() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Casablanca",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(new Date());
  const h = +parts.find(p => p.type === "hour").value % 24;
  const m = +parts.find(p => p.type === "minute").value;
  return h * 60 + m;
}

const maDay = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca" }).format(new Date());

function isWE(dayStr) {
  const d = new Date((dayStr || maDay()) + "T12:00:00Z").getUTCDay();
  return d === 0 || d === 6;
}

function callState() {
  const min = maMin();
  if (min >= CS && min < CE && !isWE()) {
    return { open: true, left: CE - min, n: min };
  }
  let daysAhead = (min < CS && !isWE()) ? 0 : 1;
  while (daysAhead < 10 && isWE(new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca" }).format(new Date(Date.now() + daysAhead * 86400000)))) {
    daysAhead++;
  }
  return { open: false, we: isWE(), until: daysAhead * 1440 + CS - min, n: min };
}

function weekDays() {
  const d = new Date(maDay() + "T12:00:00Z");
  const monOffset = (d.getUTCDay() + 6) % 7;
  return [0, 1, 2, 3, 4].map(i => new Date(d.getTime() + (i - monOffset) * 86400000).toISOString().slice(0, 10));
}

function streak(user) {
  const set = new Set(user.att || []);
  const today = maDay();
  let cur = new Date(today + "T12:00:00Z");
  let count = 0;
  if (!isWE(today) && !set.has(today) && maMin() < CE) {
    cur = new Date(cur - 86400000);
  }
  for (let i = 0; i < 400; i++) {
    const ds = cur.toISOString().slice(0, 10);
    if (isWE(ds)) {
      cur = new Date(cur - 86400000);
      continue;
    }
    if (!set.has(ds)) break;
    count++;
    cur = new Date(cur - 86400000);
  }
  return count;
}

function drawProg(user) {
  const days = weekDays();
  const set = new Set(user.att || []);
  const today = maDay();
  const attended = days.filter(d => set.has(d)).length;
  const labels = ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  $("#prog").innerHTML =
    (isWE()
      ? '<div style="text-align:center;font-size:24px;font-weight:700;color:var(--g);margin-bottom:10px">🌴 <bdi dir="ltr">Wochenende!</bdi><small class="small" style="display:block;font-weight:400">عطلة السبت والأحد: لا توجد مكالمات</small></div>'
      : "") +
    "<h2>📈 حضوري هذا الأسبوع: " + attended + " من 5" + (attended >= 5 ? " 🏆" : "") + '</h2>' +
    '<div class="pbar" style="margin:0 0 10px"><i style="width:' + (attended * 20) + '%"></i></div>' +
    '<div style="display:flex;gap:6px;text-align:center">' +
    days.map((d, idx) =>
      '<div style="flex:1"><div style="font-size:24px">' + (set.has(d) ? "✅" : d < today ? "❌" : "⚪") + '</div><div class="small">' + labels[idx] + "</div></div>"
    ).join("") +
    "</div>" +
    '<div class="small" style="margin-top:8px">🔥 أيام متتالية: ' + streak(user) + " · مجموع أيام حضوري: " + (user.att || []).length + "</div>";
}

function markAtt(user) {
  const today = maDay();
  user.att = user.att || [];
  if (!user.att.includes(today)) {
    user.att.push(today);
    save();
  }
  drawProg(user);
  try {
    postAtt(user);
    drawBoard(user);
  } catch {}
}

const AT = () => "https://ntfy.sh/" + CHAT + "-att";

function postAtt(user) {
  try {
    fetch(AT(), {
      method: "POST",
      body: JSON.stringify({ n: user.name, a: (user.att || []).slice(-14) })
    }).catch(() => {});
  } catch {}
}

function drawBoard(user) {
  try {
    const days = weekDays();
    const today = maDay();
    const boardMap = Object.assign({}, DB.board || {});
    boardMap[user.name] = user.att || [];
    const rows = Object.keys(boardMap).map(name => {
      const s = new Set(boardMap[name]);
      return { name, s, c: days.filter(d => s.has(d)).length };
    }).sort((a, b) => b.c - a.c || (a.name < b.name ? -1 : 1));

    $("#board").innerHTML =
      "<h2>🏅 لوحة الحضور هذا الأسبوع</h2>" +
      rows.map(r =>
        '<div class="day"><span>' + esc(r.name) + (r.name === user.name ? " (أنا)" : "") + "</span><span>" +
        days.map(d => r.s.has(d) ? "✅" : d < today ? "❌" : "⚪").join("") +
        " <b>" + r.c + "</b></span></div>"
      ).join("") +
      '<div class="small" style="margin-top:6px">تظهر حضور من فتح الموقع خلال آخر 12 ساعة.</div>';
  } catch {}
}

function initBoard(user) {
  drawBoard(user);
  const last = ls("sg_pa");
  if (!last || Date.now() - +last > 3600000) {
    ls("sg_pa", String(Date.now()));
    postAtt(user);
  }
  try {
    const es = new EventSource(AT() + "/sse?since=12h");
    let timer = 0;
    es.onmessage = ev => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.event !== "message") return;
        const payload = JSON.parse(msg.message);
        const nm = String(payload.n || "").slice(0, 20);
        if (!nm || nm === user.name || !Array.isArray(payload.a)) return;
        DB.board = DB.board || {};
        DB.board[nm] = payload.a.filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).slice(-14);
        clearTimeout(timer);
        timer = setTimeout(() => {
          save();
          drawBoard(user);
        }, 400);
      } catch {}
    };
  } catch {}
}

function initWords(user) {
  let query = "", starredOnly = false, newestFirst = false;
  const renderList = () => {
    try {
      const list = (user.words || [])
        .map((w, i) => ({ w, i }))
        .filter(item => (!starredOnly || item.w.s) && (!query || (item.w.d + " " + item.w.a).toLowerCase().includes(query)));
      if (newestFirst) list.reverse();

      $("#wList").innerHTML =
        "<h2>كلماتي (" + list.length + " من " + (user.words || []).length + ")</h2>" +
        (list.length
          ? list.map(item =>
              '<div class="wd"><div class="wh"><b class="de">' + esc(item.w.d) +
              '</b><span><button data-a="s" data-i="' + item.i + '">' + (item.w.s ? "⭐" : "☆") +
              '</button><button data-a="p" data-i="' + item.i + '">🔊</button><button data-a="x" data-i="' + item.i + '">✕</button></span></div>' +
              '<div dir="auto">' + esc(item.w.a) + "</div>" +
              (item.w.e ? '<div class="small de" style="margin-top:2px">' + esc(item.w.e) + "</div>" : "") +
              "</div>"
            ).join("")
          : '<div class="small">لا توجد كلمات هنا بعد.</div>');

      document.querySelectorAll("#wList button").forEach(btn => {
        btn.onclick = () => {
          const item = (user.words || [])[+btn.dataset.i];
          if (!item) return;
          const act = btn.dataset.a;
          if (act === "p") say(item.d);
          else if (act === "s") {
            item.s = !item.s;
            save();
            renderList();
          } else if (confirm("حذف هذه الكلمة؟")) {
            user.words.splice(+btn.dataset.i, 1);
            save();
            renderList();
            toast("تم الحذف");
          }
        };
      });
    } catch {}
  };

  $("#wAdd").onclick = () => {
    const de = $("#wDe").value.trim().slice(0, 60);
    const ar = $("#wAr").value.trim().slice(0, 60);
    const ex = $("#wEx").value.trim().slice(0, 120);
    if (!de || !ar) {
      toast("اكتب الكلمة ومعناها");
      return;
    }
    user.words = user.words || [];
    user.words.unshift({ d: de, a: ar, e: ex, s: false });
    save();
    $("#wDe").value = $("#wAr").value = $("#wEx").value = "";
    renderList();
    toast("تمت إضافة الكلمة ✓");
  };

  $("#wQ").oninput = ev => {
    query = ev.target.value.trim().toLowerCase();
    renderList();
  };
  $("#wStar").onclick = ev => {
    starredOnly = !starredOnly;
    ev.target.textContent = starredOnly ? "⭐ كل الكلمات" : "⭐ الصعبة فقط";
    renderList();
  };
  $("#wSort").onclick = ev => {
    newestFirst = !newestFirst;
    ev.target.textContent = newestFirst ? "↕ الأقدم أولاً" : "↕ الأحدث أولاً";
    renderList();
  };
  renderList();
}

const hm = mins => Math.floor(mins / 60) + " س و " + (mins % 60) + " د";
const hhmm = mins => String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");

function todayDI() {
  const dayStr = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca" }).format(new Date());
  return Math.max(0, Math.round((Date.parse(dayStr + "T00:00:00Z") - Date.parse(cfg().start + "T00:00:00Z")) / 86400000));
}

const SEG = [
  [0, "تسخين", "كل شخص يعرّف بنفسه ويحكي عن يومه بجملتين"],
  [10, "السؤال 1", 0],
  [25, "السؤال 2", 1],
  [40, "السؤال 3", 2],
  [55, "مناظرة", "فريقان: مع وضد حول الموضوع — Dafür / Dagegen"],
  [70, "ختام", "كل شخص يقول كلمة جديدة تعلّمها اليوم"]
];

const HINTS = [
  "Meiner Meinung nach …",
  "Ich bin der Meinung, dass …",
  "Einerseits …, andererseits …",
  "Ein Vorteil ist, dass …",
  "Ein Nachteil ist, dass …",
  "Da stimme ich dir zu, weil …",
  "Da bin ich anderer Meinung, denn …",
  "Zum Beispiel …",
  "Zusammenfassend kann man sagen, dass …",
  "Das hängt davon ab, ob …"
];

function initCall(user) {
  const BASE = "https://meet.jit.si/" + ROOM + "-";
  const callTopicUrl = "https://ntfy.sh/" + CHAT + "-rooms";
  const topic = TOPICS[todayDI() % TOPICS.length];
  const online = {}, waves = {}, seenQ = new Set(), drawnIdx = new Set(), seenCorr = new Set();
  const RID = /^[a-z0-9]{6,12}$/, UID = /^[A-Za-z0-9_-]{4,40}$/;
  let cur = null, pollTimer = 0, esCall = null, miniPic = "", lastSeg = -2, raisedHand = false;

  const newRid = () => {
    const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
    try {
      return Array.from(crypto.getRandomValues(new Uint8Array(9)), b => abc[b % 36]).join("");
    } catch {
      return Array.from({ length: 9 }, () => abc[Math.floor(Math.random() * 36)]).join("");
    }
  };

  if (user.pic && OKPIC.test(user.pic)) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 48;
      c.getContext("2d").drawImage(img, 0, 0, 48, 48);
      const dataUrl = c.toDataURL("image/jpeg", 0.5);
      if (dataUrl.length < 2200) miniPic = dataUrl;
    };
    img.src = user.pic;
  }

  $("#rTopic").innerHTML = esc(topic.de) + "<small>" + esc(topic.ar) + "</small>";

  function send(obj) {
    try {
      fetch(callTopicUrl, {
        method: "POST",
        body: JSON.stringify(Object.assign({ i: user.id, n: user.name, p: miniPic }, cur ? { r: cur.r } : {}, obj))
      }).catch(() => {});
    } catch {}
  }

  const roomUrl = () =>
    BASE + cur.r + "#userInfo.displayName=" + encodeURIComponent('"' + user.name + '"') +
    "&config.disableDeepLinking=true&config.startWithVideoMuted=true";

  function liveRooms() {
    const now = Date.now(), map = {};
    Object.keys(online).forEach(id => {
      const o = online[id];
      if (o.t < now - 100000) return;
      const x = map[o.r] || (map[o.r] = { r: o.r, ti: "", hn: "", m: [] });
      if (o.ti && !x.ti) x.ti = o.ti;
      if (o.hn && !x.hn) x.hn = o.hn;
      x.m.push({ id, n: o.n, p: o.p });
    });
    return Object.values(map);
  }

  function renderRooms() {
    const rooms = liveRooms();
    window.__live = rooms.length;
    $("#rlT").textContent = "🎧 الغرف المفتوحة (" + rooms.length + ")";
    const html = rooms.length
      ? rooms.map(rm =>
          '<div class="rm"><div style="flex:1;min-width:0"><b dir="auto">' + esc(rm.ti || ("غرفة " + (rm.hn || ""))) + "</b>" +
          '<div class="small">أنشأها ' + esc(rm.hn || "—") + " · " + rm.m.length + " 👥</div>" +
          '<div style="display:flex;gap:4px;margin-top:6px">' +
          rm.m.slice(0, 6).map(x => av({ name: x.n, pic: x.id === user.id ? user.pic : x.p }, 30)).join("") + "</div></div>" +
          (cur && cur.r === rm.r
            ? '<span class="lv">أنت هنا</span>'
            : '<button class="btn gold" data-r="' + rm.r + '" style="width:auto;margin:0;padding:10px 18px">انضمام</button>') +
          "</div>"
        ).join("")
      : '<div class="small">لا توجد غرف مفتوحة الآن. أنشئ أول غرفة 🎙</div>';
    const h = hp(html);
    if ($("#rooms").dataset.h !== h) {
      $("#rooms").dataset.h = h;
      $("#rooms").innerHTML = html;
    }
    return rooms.length;
  }

  $("#rooms").onclick = ev => {
    const b = ev.target.closest("button[data-r]");
    if (!b) return;
    const rm = liveRooms().find(x => x.r === b.dataset.r);
    if (rm) enterRoom({ r: rm.r, ti: rm.ti, hn: rm.hn });
  };

  $("#rCreate").onclick = () => {
    const ti = $("#rName").value.trim().replace(/\s+/g, " ").slice(0, 30);
    $("#rName").value = "";
    enterRoom({ r: newRid(), ti, hn: user.name });
  };

  function renderPeople() {
    if (!cur) return;
    const now = Date.now();
    const ids = Object.keys(online)
      .filter(id => online[id].r === cur.r && online[id].t > now - 100000)
      .sort((a, b) => (online[a].n < online[b].n ? -1 : 1));
    $("#pplT").textContent = "👥 في الغرفة الآن (" + ids.length + ")";
    const html = ids.length
      ? ids.map(id => {
          const o = online[id];
          return '<div class="pp" data-i="' + esc(id) + '" style="width:66px;text-align:center;cursor:pointer">' +
            '<div style="display:flex;justify-content:center">' + av({ name: o.n, pic: id === user.id ? user.pic : o.p }, 46) + "</div>" +
            '<div class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
            (waves[id] && Date.now() - waves[id] < 300000 ? "✋ " : "") + esc(o.n) + "</div></div>";
        }).join("")
      : '<div class="small">لا أحد هنا الآن.</div>';
    const h = hp(html);
    if ($("#ppl").dataset.h !== h) {
      $("#ppl").dataset.h = h;
      $("#ppl").innerHTML = html;
    }
    document.querySelectorAll("#ppl .pp").forEach(el => {
      el.onclick = () => {
        const target = el.dataset.i;
        if (target === user.id || !cur) return;
        const o = online[target];
        if (confirm("رفع ✋ لطلب إذن تصحيح خطأ " + (o ? o.n : "") + "؟")) send({ h: target });
      };
    });
  }

  function showDrawnQuestion(msgObj, payload, drawerName) {
    if (seenQ.has(msgObj.id) || payload.d !== maDay() || !(payload.qd >= 0 && payload.qd < topic.q.length)) return;
    seenQ.add(msgObj.id);
    drawnIdx.add(payload.qd);
    const box = $("#qcard");
    box.innerHTML =
      '<div class="small">🎯 السؤال المسحوب · سحبه ' + esc(drawerName) + "</div>" +
      '<div class="topic" style="font-size:20px;margin-top:6px">' + esc(topic.q[payload.qd]) + "</div>";
    box.classList.remove("hide");
  }

  $("#draw").onclick = () => {
    if (!cur) return;
    let pool = [...topic.q.keys()].filter(i => !drawnIdx.has(i));
    if (!pool.length) {
      drawnIdx.clear();
      pool = [...topic.q.keys()];
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    showDrawnQuestion({ id: "l" + Date.now() }, { qd: chosen, d: maDay() }, user.name);
    send({ qd: chosen, d: maDay() });
  };

  $("#wave").onclick = () => {
    if (!cur) return;
    raisedHand = !raisedHand;
    send({ w: raisedHand ? 1 : 0 });
    if (raisedHand) waves[user.id] = Date.now();
    else delete waves[user.id];
    $("#wave").textContent = raisedHand ? "🙋 إنزال اليد" : "✋ أريد التحدث";
    renderPeople();
  };

  function handleCorrection(msgObj, payload, senderId, senderName) {
    if (seenCorr.has(msgObj.id) || Date.now() / 1000 - msgObj.time > 60) return;
    seenCorr.add(msgObj.id);
    const box = $("#hand");
    if (payload.h === user.id) {
      box.innerHTML =
        "<h2>✋ " + esc(senderName) + " يريد تصحيح خطئك</h2>" +
        '<div class="small">هل تسمح له بتصحيحك الآن؟</div>' +
        '<div class="two"><button class="btn gold" id="hy">👍 موافق</button><button class="btn ghost" id="hn">لاحقاً</button></div>';
      box.classList.remove("hide");
      $("#hy").onclick = () => {
        send({ k: senderId });
        box.classList.add("hide");
      };
      $("#hn").onclick = () => box.classList.add("hide");
    } else if (payload.k === user.id) {
      box.innerHTML =
        "<h2>✅ " + esc(senderName) + " سمح لك بالتصحيح</h2>" +
        '<div class="small">صحّح له الآن بلطف، ثم قل: Das ist besser!</div>';
      box.classList.remove("hide");
      setTimeout(() => box.classList.add("hide"), 20000);
    }
  }

  function connectCallStream() {
    if (esCall) return;
    try {
      esCall = new EventSource(callTopicUrl + "/sse?since=20m");
    } catch {
      esCall = null;
      return;
    }
    esCall.onmessage = ev => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.event !== "message") return;
        const pl = JSON.parse(msg.message);
        if (!pl || typeof pl.n !== "string" || typeof pl.i !== "string" || !UID.test(pl.i)) return;
        if (!RID.test(pl.r || "")) return;
        const sid = pl.i, nm = pl.n.slice(0, 20), r = pl.r;
        if (pl.o === 0) {
          delete online[sid];
          delete waves[sid];
          updateCallUI();
          return;
        }
        if (pl.o === 1) {
          online[sid] = {
            t: msg.time * 1000,
            n: nm,
            r,
            ti: String(pl.ti || "").slice(0, 30),
            hn: String(pl.hn || "").slice(0, 20),
            p: OKPIC.test(pl.p || "") ? pl.p : ""
          };
          updateCallUI();
          return;
        }
        if (!cur || r !== cur.r) return;
        if (pl.w !== undefined) {
          if (pl.w) {
            waves[sid] = msg.time * 1000;
            if (sid !== user.id && Date.now() - msg.time * 1000 < 30000) toast("✋ " + nm + " يريد التحدث");
          } else {
            delete waves[sid];
          }
          renderPeople();
          return;
        }
        if (pl.qd !== undefined) {
          showDrawnQuestion(msg, pl, nm);
          return;
        }
        if (pl.h || pl.k) handleCorrection(msg, pl, sid, nm);
      } catch {}
    };
  }

  function heartbeat() {
    if (!cur) return;
    online[user.id] = { t: Date.now(), n: user.name, r: cur.r, ti: cur.ti, hn: cur.hn, p: miniPic };
    send({ o: 1, ti: cur.ti, hn: cur.hn });
  }

  function enterRoom(room) {
    if (cur) exitRoom();
    cur = { r: room.r, ti: String(room.ti || "").slice(0, 30), hn: String(room.hn || "").slice(0, 20) };
    markAtt(user);
    try {
      window.open(roomUrl(), "_blank");
    } catch {}
    heartbeat();
    clearInterval(pollTimer);
    pollTimer = setInterval(heartbeat, 40000);
    updateCallUI();
  }

  function exitRoom() {
    if (!cur) return;
    const r = cur.r;
    cur = null;
    clearInterval(pollTimer);
    $("#frame").innerHTML = "";
    delete online[user.id];
    delete waves[user.id];
    raisedHand = false;
    drawnIdx.clear();
    $("#wave").textContent = "✋ أريد التحدث";
    $("#qcard").classList.add("hide");
    $("#hand").classList.add("hide");
    send({ o: 0, r });
    updateCallUI();
  }

  $("#go").onclick = () => {
    if (!cur) return;
    $("#frame").innerHTML = "";
    try {
      window.open(roomUrl(), "_blank");
    } catch {}
  };
  $("#goin").onclick = () => {
    if (!cur) return;
    $("#frame").innerHTML = '<iframe allow="camera; microphone; fullscreen; display-capture; autoplay" title="غرفة صوتية" src="' + esc(roomUrl()) + '"></iframe>';
  };
  $("#leave").onclick = () => exitRoom();

  window.addEventListener("pagehide", () => {
    if (cur && navigator.sendBeacon) {
      navigator.sendBeacon(callTopicUrl, JSON.stringify({ i: user.id, n: user.name, r: cur.r, o: 0 }));
    }
  });

  function renderSchedule(activeIdx) {
    let html = '<h2>🗓 جدول المكالمة اليومية المقترحة</h2><div class="two"><button class="btn ghost" id="rh">💬 جملة مساعدة</button></div><div id="rOut" class="q hide"></div>';
    html += SEG.map((seg, idx) =>
      '<div class="day' + (idx === activeIdx ? " today" : "") + '"><span>' + hhmm(CS + seg[0]) + " · " + seg[1] +
      '</span><span class="small" style="max-width:62%">' +
      (typeof seg[2] === "number"
        ? "🔒 سؤال مخفي — اسحبه"
        : esc(seg[2]).replace(/([A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß \/]*[A-Za-zÄÖÜäöüß])/g, '<bdi dir="ltr">$1</bdi>')) +
      "</span></div>"
    ).join("");
    $("#ideas").innerHTML = html;
    $("#rh").onclick = () => {
      const outEl = $("#rOut");
      outEl.textContent = HINTS[Math.floor(Math.random() * HINTS.length)];
      outEl.classList.remove("hide");
    };
  }

  function updateCallUI() {
    const st = callState();
    const live = renderRooms();
    $("#callc").classList.toggle("hide", !cur);
    $("#pplc").classList.toggle("hide", !cur);
    if (cur) $("#curT").textContent = "🎙 " + (cur.ti || "غرفة " + cur.hn);
    $("#cState").textContent = cur
      ? "🟢 أنت داخل غرفة صوتية"
      : live
        ? "🔴 " + live + " غرفة مفتوحة الآن"
        : "لا توجد غرف مفتوحة الآن";
    $("#cSub").textContent = "الموعد المقترح للمكالمة اليومية: 20:00–21:15 بتوقيت المغرب" + (st.we ? " · اليوم عطلة" : "");
    document.querySelector('.nav [data-t="Call"]').classList.toggle("live", live > 0 && !cur);
    const elapsed = st.open ? st.n - CS : -1;
    let segIdx = -1;
    SEG.forEach((seg, idx) => {
      if (elapsed >= seg[0]) segIdx = idx;
    });
    if (segIdx !== lastSeg) {
      lastSeg = segIdx;
      renderSchedule(segIdx);
    }
    renderPeople();
  }

  connectCallStream();
  setInterval(updateCallUI, 15000);
  updateCallUI();
  return updateCallUI;
}

const ST = "دردشة مفتوحة للجميع · الرسائل 12 ساعة · الصور 3 ساعات";
const CHAT = "sprechrunde-fes-q4m8x2-chat";
const NT = "https://ntfy.sh/" + CHAT;

function initChat(user) {
  const msgsEl = $("#msgs");
  const seenIds = new Set();
  const picCache = {};
  let esChat = null, miniPic = "";

  try {
    Object.assign(picCache, JSON.parse(ls("sg_pics") || "{}"));
  } catch {}

  if (user.pic && OKPIC.test(user.pic)) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 48;
      c.getContext("2d").drawImage(img, 0, 0, 48, 48);
      const url = c.toDataURL("image/jpeg", 0.5);
      if (url.length < 2200) miniPic = url;
    };
    img.src = user.pic;
  }

  const fmtTime = ts => new Date(ts * 1000).toLocaleTimeString("ar-MA-u-nu-latn", { hour: "2-digit",minute: "2-digit" });
  const safeDecode = s => {
    try { return decodeURIComponent(s || ""); } catch { return s || ""; }
  };
  const expiredHtml = "<small>🖼️ انتهت صلاحية الصورة</small>";

  function appendMsg(raw) {
    if (raw.event !== "message" || seenIds.has(raw.id)) return;
    let payload;
    try { payload = JSON.parse(raw.message); } catch { return; }
    const att = raw.attachment;
    const imgAtt = att && /^image\//.test(att.type || "") && String(att.url).indexOf("https://ntfy.sh/file/") === 0 ? att : null;
    if (!payload || typeof payload.n !== "string" || (!imgAtt && typeof payload.t !== "string")) return;

    seenIds.add(raw.id);
    const sender = (payload.e ? safeDecode(payload.n) : payload.n).slice(0, 20);
    const isMe = sender === user.name;
    const text = imgAtt ? safeDecode(payload.c) : payload.t;

    if (!isMe && payload.p && OKPIC.test(payload.p)) {
      picCache[sender] = payload.p;
      ls("sg_pics", JSON.stringify(picCache));
    }

    const nearBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 200;
    const imgHtml = imgAtt
      ? (imgAtt.expires * 1000 < Date.now()
          ? expiredHtml
          : '<a href="' + esc(imgAtt.url) + '" target="_blank" rel="noopener"><img class="ci" alt="" loading="lazy" src="' + esc(imgAtt.url) + '" onerror="this.outerHTML=\'' + expiredHtml + '\'"></a>')
      : "";

    msgsEl.insertAdjacentHTML(
      "beforeend",
      '<div class="cm' + (isMe ? " me" : "") + '">' +
      av({ name: sender, pic: isMe ? user.pic : picCache[sender] }, 34) +
      '<div class="cb"><b style="color:' + hue(sender) + '">' + esc(sender) + "</b>" +
      imgHtml +
      (text ? '<span dir="auto">' + esc(text.slice(0, 400)) + "</span>" : "") +
      "<small>" + fmtTime(raw.time) + "</small></div></div>"
    );

    if (nearBottom || isMe) {
      window.scrollTo(0, document.body.scrollHeight);
    }
  }

  function resizeImage(file, cb) {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objUrl);
      canvas.toBlob(cb, "image/jpeg", 0.78);
    };
    img.onerror = () => alert("تعذر قراءة الصورة، جرّب صورة أخرى.");
    img.src = objUrl;
  }

  function sendImage() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const caption = $("#cIn").value.trim().slice(0, 150);
      $("#cSt").textContent = "جارٍ إرسال الصورة…";
      resizeImage(file, blob => {
        fetch(NT, {
          method: "PUT",
          headers: {
            Filename: "photo.jpg",
            Message: JSON.stringify({ n: encodeURIComponent(user.name), c: encodeURIComponent(caption), e: 1 })
          },
          body: blob
        }).then(r => {
          if (!r.ok) throw 0;
          $("#cIn").value = "";
          $("#cSt").textContent = ST;
        }).catch(() => {
          $("#cSt").textContent = ST;
          alert("تعذر إرسال الصورة. تأكد من الاتصال بالإنترنت.");
        });
      });
    };
    input.click();
  }

  function sendText() {
    const txt = $("#cIn").value.trim();
    if (!txt) return;
    fetch(NT, {
      method: "POST",
      body: JSON.stringify({ n: user.name, t: txt, p: miniPic })
    }).then(r => {
      if (!r.ok) throw 0;
      $("#cIn").value = "";
    }).catch(() => alert("تعذر الإرسال. تأكد من الاتصال بالإنترنت."));
  }

  $("#cSend").onclick = sendText;
  $("#cImg").onclick = sendImage;
  $("#cIn").onkeydown = ev => {
    if (ev.key === "Enter" && !ev.shiftKey) {
      ev.preventDefault();
      sendText();
    }
  };

  return function connectChat() {
    if (!esChat) {
      try {
        esChat = new EventSource(NT + "/sse?since=12h");
      } catch {
        esChat = null;
        $("#cSt").textContent = "الاتصال غير متاح هنا، جرّب من الرابط في Safari";
        return;
      }
      esChat.onmessage = ev => {
        try {
          appendMsg(JSON.parse(ev.data));
        } catch {}
      };
      esChat.onopen = () => {
        $("#cSt").textContent = ST;
      };
      esChat.onerror = () => {
        $("#cSt").textContent = "لا يوجد اتصال… جارٍ إعادة المحاولة";
      };
    }
  };
}

(async function boot() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist();
    }
  } catch {}

  if (ls("sg_dk") === "1") document.body.classList.add("dk");

  const acc = loadAccounts().find(a => a.id === ls("sg_me"));
  if (!acc) {
    showAuth();
    return;
  }
  DB = loadDB(acc);

  const hashParams = new URLSearchParams((location.hash || "").replace(/^#/, ""));
  const gMatch = (hashParams.get("g") || "").match(/^(\d+),(\d{4}-\d{2}-\d{2})$/);
  if (gMatch) {
    DB.cfg = Object.assign(DB.cfg || {}, { n: +gMatch[1], start: gMatch[2] });
    save();
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {}
  }

  const me = DB.members.find(m => m.id === DB.me);
  if (!me) {
    showAuth();
    return;
  }

  try {
    showMain(sorted(), me);
  } catch (err) {
    console.error(err);
    const errBox = $("#err");
    errBox.textContent = "حدث خطأ بسيط. أعد تحميل الصفحة، وبياناتك محفوظة على جهازك.";
    errBox.classList.remove("hide");
  }
})();
