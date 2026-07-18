// ===== CONFIGURAÇÃO (edite aqui) =====
const VALOR_DIA = 100;   // R$ por dia de trabalho
const HORA_INICIO = 15;  // início do turno
const HORA_FIM = 23;     // fim do turno
// =====================================

const SEG_TURNO = (HORA_FIM - HORA_INICIO) * 3600;
const POR_SEGUNDO = VALOR_DIA / SEG_TURNO;
const POR_HORA = VALOR_DIA / (HORA_FIM - HORA_INICIO);

const MARCOS = [25, 50, 75, 100];

const FRASES = [
    { pct: 0,    texto: 'Turno iniciado. Bora fazer dinheiro.' },
    { pct: 6,    texto: 'Cada segundo caindo na conta.' },
    { pct: 12.5, texto: 'Primeira hora paga!' },
    { pct: 25,   texto: 'R$ 25 — já pagou o almoço!' },
    { pct: 37.5, texto: 'Ritmo forte. Nada te segura hoje.' },
    { pct: 50,   texto: 'Metade do dia, metade da grana!' },
    { pct: 62.5, texto: 'O mais difícil já passou.' },
    { pct: 75,   texto: 'R$ 75 — reta final!' },
    { pct: 87.5, texto: 'Última hora. Fecha com chave de ouro.' },
    { pct: 96,   texto: 'Quase lá. Termina forte!' },
];

const el = {
    counter: document.getElementById('counter'),
    fill: document.getElementById('progressFill'),
    pct: document.getElementById('progressPct'),
    goal: document.getElementById('progressGoal'),
    rate: document.getElementById('rate'),
    status: document.getElementById('status'),
    particles: document.getElementById('particles'),
};

const fmtValor = (v) => 'R$ ' + v.toFixed(4).replace('.', ',');
const fmtMoeda = (v) => v.toFixed(2).replace('.', ',');

function segundosDecorridos(agora) {
    const inicio = new Date(agora);
    inicio.setHours(HORA_INICIO, 0, 0, 0);
    return (agora - inicio) / 1000;
}

function ganhoAtual(agora) {
    const s = segundosDecorridos(agora);
    return Math.min(Math.max(s, 0), SEG_TURNO) * POR_SEGUNDO;
}

function fraseParaProgresso(pct) {
    let atual = FRASES[0];
    for (const f of FRASES) {
        if (pct >= f.pct) atual = f;
    }
    return atual.texto;
}

// ===== estado =====
let marcosCelebrados = MARCOS.filter((m) => ganhoAtual(new Date()) >= m).length;
let fraseAtual = '';
let fimCelebrado = ganhoAtual(new Date()) >= VALOR_DIA;
let introRodando = true;

// ===== render =====
function render(ganho, agora) {
    const pct = (ganho / VALOR_DIA) * 100;

    el.counter.textContent = fmtValor(ganho);
    el.fill.style.width = pct + '%';
    el.pct.textContent = Math.floor(pct) + '%';

    const s = segundosDecorridos(agora);

    if (s < 0) {
        const faltam = -s;
        const h = Math.floor(faltam / 3600);
        const m = Math.floor((faltam % 3600) / 60);
        trocarFrase(`Faltam ${h}h${String(m).padStart(2, '0')}min para começar a ganhar.`);
    } else if (s >= SEG_TURNO) {
        trocarFrase(`Turno encerrado — R$ ${fmtMoeda(VALOR_DIA)} no bolso. Dia vencido.`);
    } else {
        trocarFrase(fraseParaProgresso(pct));
    }
}

function trocarFrase(nova) {
    if (nova === fraseAtual) return;
    fraseAtual = nova;
    gsap.timeline()
        .to(el.status, { opacity: 0, y: -10, duration: 0.25, ease: 'power2.in' })
        .add(() => { el.status.textContent = nova; })
        .fromTo(el.status, { opacity: 0, y: 12 }, { opacity: 0.92, y: 0, duration: 0.45, ease: 'power3.out' });
}

// ===== celebrações =====
function burstParticulas(qtd, forca) {
    const rect = el.counter.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const cores = ['#00ff88', '#00e5ff', '#baffdc', '#ffffff'];

    for (let i = 0; i < qtd; i++) {
        const p = document.createElement('span');
        const tam = 4 + Math.random() * 7;
        const cor = cores[Math.floor(Math.random() * cores.length)];
        p.style.cssText = `left:${cx}px;top:${cy}px;width:${tam}px;height:${tam}px;background:${cor};box-shadow:0 0 ${tam * 2}px ${cor};`;
        el.particles.appendChild(p);

        const ang = Math.random() * Math.PI * 2;
        const dist = (60 + Math.random() * 160) * forca;

        gsap.to(p, {
            x: Math.cos(ang) * dist,
            y: Math.sin(ang) * dist - 30,
            opacity: 0,
            scale: 0.2,
            duration: 0.9 + Math.random() * 0.6,
            ease: 'power3.out',
            onComplete: () => p.remove(),
        });
    }
}

function celebrarMarco() {
    burstParticulas(26, 1);
    gsap.fromTo(el.counter, { scale: 1 }, {
        scale: 1.14, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out',
    });
    gsap.fromTo('.bg-glow', { opacity: 0.14 }, {
        opacity: 0.34, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out',
    });
}

function celebrarFim() {
    burstParticulas(50, 1.6);
    gsap.delayedCall(0.35, () => burstParticulas(36, 1.2));
    gsap.fromTo(el.counter, { scale: 1 }, {
        scale: 1.2, duration: 0.2, yoyo: true, repeat: 1, ease: 'back.out(3)',
    });
}

function checarMarcos(ganho) {
    if (introRodando) return;
    const alcancados = MARCOS.filter((m) => ganho >= m).length;
    if (alcancados > marcosCelebrados) {
        marcosCelebrados = alcancados;
        if (ganho >= VALOR_DIA && !fimCelebrado) {
            fimCelebrado = true;
            celebrarFim();
        } else {
            celebrarMarco();
        }
    }
}

// ===== loop =====
function loop() {
    const agora = new Date();
    const ganho = ganhoAtual(agora);
    render(ganho, agora);
    checarMarcos(ganho);
    requestAnimationFrame(loop);
}

// ===== inicialização =====
el.rate.textContent = `+ ${fmtValor(POR_SEGUNDO)}/seg · R$ ${fmtMoeda(POR_HORA)}/hora`;
el.goal.textContent = `meta R$ ${fmtMoeda(VALOR_DIA)}`;

gsap.from('.widget > *', {
    opacity: 0,
    y: 26,
    stagger: 0.1,
    duration: 0.9,
    ease: 'power3.out',
});

const alvoIntro = ganhoAtual(new Date());
const proxy = { v: 0 };
gsap.to(proxy, {
    v: alvoIntro,
    duration: Math.min(1.8, 0.4 + alvoIntro / 40),
    ease: 'power3.out',
    onUpdate: () => render(proxy.v, new Date()),
    onComplete: () => {
        introRodando = false;
        loop();
    },
});
