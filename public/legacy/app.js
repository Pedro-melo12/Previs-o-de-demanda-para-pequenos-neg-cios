var $ = function (s) { return document.querySelector(s); }, user = null, lastUp = null;
var fmt = function (n) { return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }, num = function (n) { return n.toLocaleString("pt-BR"); };
// dados fictícios
var PR = [["Refrigerante", "Bebidas", 9], ["Água mineral", "Bebidas", 3], ["Pão francês", "Padaria", .8], ["Bolo caseiro", "Padaria", 18], ["Shampoo", "Higiene", 17.5], ["Sabonete", "Higiene", 3], ["Arroz 5kg", "Mercearia", 28], ["Feijão", "Mercearia", 8], ["Biscoito", "Mercearia", 4.5], ["Detergente", "Limpeza", 2.9]];
var W = [9, 8, 12, 3, 2, 4, 4, 5, 6, 3], seed = 7;
function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
var DATA = [], today = new Date(2026, 11, 6);
for (var d = 0; d < 90; d++) {
    var dt = new Date(today);
    dt.setDate(dt.getDate() - d);
    var wk = dt.getDay() % 6 == 0 ? 1.5 : 1, n = Math.round((8 + rnd() * 10) * wk);
    for (var i = 0; i < n; i++) {
        var r = rnd() * W.reduce(function (a, b) { return a + b; }), k = 0;
        while (r > W[k]) {
            r -= W[k];
            k++;
        }
        var p = PR[k], q = p[0] == "Pão francês" ? 5 + Math.floor(rnd() * 15) : 1 + Math.floor(rnd() * 4);
        DATA.push({ d: dt, p: p[0], c: p[1], q: q, t: q * p[2] });
    }
}
var F = { per: 30, cat: "", prod: "", gran: "dia" };
function nav() {
    var r = route(), l = [["login", "Entrar"], ["cadastro", "Cadastrar"]];
    if (user)
        l = [["area", "Área do cliente"], ["dashboard", "Dashboard"], ["sair", "Sair"]];
    $("#nav").innerHTML = l.map(function (x) { return '<a class="nav' + (r == x[0] ? " on" : "") + '" href="#' + x[0] + '">' + x[1] + "</a>"; }).join("");
}
function route() { return location.hash.slice(1) || "login"; }
function go() {
    var r = route();
    if (r == "sair") {
        user = null;
        lastUp = null;
        location.hash = "login";
        return;
    }
    if (!user && (r == "area" || r == "dashboard")) {
        location.hash = "login";
        return;
    }
    nav();
    ({ login: login, cadastro: cadastro, area: area, dashboard: dash })[r] ? ({ login: login, cadastro: cadastro, area: area, dashboard: dash })[r]() : login();
    window.scrollTo(0, 0);
}
function login() { $("#app").innerHTML = '<div class="card auth"><h1>Entrar</h1><p class="m">Acesse o painel da sua empresa.</p><label>E-mail</label><input id="e" type="email" placeholder="empresa@email.com"><label>Senha</label><input id="s" type="password"><div id="m"></div><button onclick="doLogin()" style="width:100%">Entrar</button><p class="m" style="margin-top:14px">Sem conta? <a href="#cadastro">Cadastre sua empresa</a></p></div>'; }
function doLogin() {
    var e = $("#e").value.trim(); if (!e || !$("#s").value) {
        $("#m").innerHTML = '<div class="msg err">Informe e-mail e senha.</div>';
        return;
    } user = { nome: "Mercadinho Boa Vista", id: "001", email: e }; location.hash = "area";
}
function cadastro() { $("#app").innerHTML = '<div class="card auth"><h1>Cadastrar empresa</h1><p class="m">Cada empresa recebe um identificador próprio.</p><label>Nome da empresa</label><input id="n"><label>E-mail</label><input id="e" type="email"><label>Senha</label><input id="s" type="password"><div id="m"></div><button onclick="doCad()" style="width:100%">Criar conta</button></div>'; }
function doCad() {
    var n = $("#n").value.trim(), e = $("#e").value.trim(); if (!n || !e || $("#s").value.length < 6) {
        $("#m").innerHTML = '<div class="msg err">Preencha todos os campos (senha com 6+ caracteres).</div>';
        return;
    } user = { nome: n, id: "002", email: e }; location.hash = "area";
}
function area() { $("#app").innerHTML = '<h1>Olá, ' + esc(user.nome) + '</h1><p class="m">ID da empresa: ' + user.id + '</p><div class="grid g2"><div class="card"><h2>1. Modelo de planilha</h2><p class="m">Use a estrutura padrão para enviar suas vendas (.csv ou .xlsx).</p><div class="wrap"><table><tr><th>Campo</th><th>Descrição</th></tr><tr><td>Data da venda</td><td>Dia da venda</td></tr><tr><td>Produto</td><td>Nome do produto</td></tr><tr><td>Categoria</td><td>Categoria</td></tr><tr><td>Quantidade</td><td>Qtd. vendida</td></tr><tr><td>Valor unitário</td><td>Preço unitário</td></tr><tr><td>Valor total</td><td>Total da venda</td></tr></table></div><button class="sec" onclick="tpl()">Baixar modelo de planilha</button><div id="t"></div></div><div class="card"><h2>2. Enviar dados de vendas</h2><div class="drop"><input id="f" type="file" accept=".csv,.xlsx"><p>Validamos colunas, datas, vazios e valores numéricos.</p></div><button onclick="up()">Enviar dados de vendas</button> <button class="sec" onclick="demo()">Usar dados de exemplo</button><div id="r"></div></div></div><div class="card"><h2>Último envio</h2><div id="u">' + (lastUp ? lastUp : "Nenhum envio realizado ainda.") + '</div>' + (lastUp ? '<a class="btn" href="#dashboard" style="display:inline-block;text-decoration:none">Ver dashboard</a>' : "") + "</div>"; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function tpl() { $("#t").innerHTML = '<div class="msg ok">Protótipo: o arquivo modelo (Data da venda; Produto; Categoria; Quantidade; Valor unitário; Valor total) será baixado pelo back-end.</div>'; }
function done(name, n) { lastUp = "<b>" + esc(name) + "</b> — " + n + " registros — " + new Date().toLocaleString("pt-BR"); $("#r").innerHTML = '<div class="msg ok">Dados validados e importados (' + n + " registros).</div>"; $("#u").innerHTML = lastUp + '<br><a href="#dashboard">Abrir dashboard</a>'; }
function demo() { done("vendas_exemplo.csv", DATA.length); }
function up() {
    var f = $("#f").files[0];
    if (!f) {
        $("#r").innerHTML = '<div class="msg err">Selecione um arquivo .csv ou .xlsx.</div>';
        return;
    }
    if (!/\.(csv|xlsx)$/i.test(f.name)) {
        $("#r").innerHTML = '<div class="msg err">Formato inválido. Envie .csv ou .xlsx.</div>';
        return;
    }
    if (/\.xlsx$/i.test(f.name)) {
        done(f.name, DATA.length);
        return;
    }
    var rd = new FileReader();
    rd.onload = function () {
        var L = String(rd.result).split(/\r?\n/).filter(Boolean), H = (L[0] || "").toLowerCase(), need = ["data", "produto", "categoria", "quantidade", "valor unit", "valor total"], miss = need.filter(function (x) { return H.indexOf(x) < 0; }), er = [];
        if (miss.length)
            er.push("Colunas ausentes: " + miss.join(", "));
        L.slice(1).forEach(function (l, i) {
            var c = l.split(/[;,]/); if (c.length < 6 || c.some(function (x) { return !x.trim(); }))
                er.push("Linha " + (i + 2) + ": campo vazio ou registro incompleto");
        });
        if (er.length)
            $("#r").innerHTML = '<div class="msg err"><b>Corrija antes de enviar:</b><br>' + er.slice(0, 6).map(esc).join("<br>") + "</div>";
        else
            done(f.name, L.length - 1);
    };
    rd.readAsText(f);
}
function filt() { var lim = new Date(today); lim.setDate(lim.getDate() - F.per); return DATA.filter(function (x) { return x.d > lim && (!F.cat || x.c == F.cat) && (!F.prod || x.p == F.prod); }); }
function grp(rows, key) { var m = {}; rows.forEach(function (x) { var k = key(x); m[k] = (m[k] || 0) + x.t; }); return m; }
function sel(id, opts, val, lab) { return '<div><label>' + lab + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) == String(val) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>"; }
function dash() {
    var cats = [["", "Todas"]].concat(Array.from(new Set(PR.map(function (p) { return p[1]; }))).map(function (c) { return [c, c]; })), prs = [["", "Todos"]].concat(PR.map(function (p) { return [p[0], p[0]]; }));
    $("#app").innerHTML = '<h1>Dashboard — ' + esc(user.nome) + '</h1><p class="m">Dados de exemplo (últimos 90 dias).</p><div class="card filters">' + sel("fp", [[7, "7 dias"], [30, "30 dias"], [60, "60 dias"], [90, "90 dias"]], F.per, "Período") + sel("fc", cats, F.cat, "Categoria") + sel("fr", prs, F.prod, "Produto") + '</div><div id="d"></div>';
    ["fp", "fc", "fr"].forEach(function (id) { $("#" + id).onchange = function () { F.per = +$("#fp").value; F.cat = $("#fc").value; F.prod = $("#fr").value; draw(); }; });
    draw();
}
function draw() {
    var R = filt(), tot = R.reduce(function (a, x) { return a + x.t; }, 0), qt = R.reduce(function (a, x) { return a + x.q; }, 0), ts = R.length;
    if (!ts) {
        $("#d").innerHTML = '<div class="card">Nenhuma venda para os filtros escolhidos.</div>';
        return;
    }
    var byP = grp(R, function (x) { return x.p; }), pl = Object.keys(byP).sort(function (a, b) { return byP[b] - byP[a]; }), byC = grp(R, function (x) { return x.c; }), cl = Object.keys(byC).sort(function (a, b) { return byC[b] - byC[a]; }), dn = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], byW = grp(R, function (x) { return x.d.getDay(); });
    var mx = function (o) { return Math.max.apply(null, Object.keys(o).map(function (k) { return o[k]; })); };
    var bars = function (o, ks, m, c) { return ks.map(function (k) { return '<div class="bar"><span class="n">' + esc(k) + '</span><div style="width:' + Math.max(2, o[k] / m * 55) + '%;' + (c ? "background:" + c : "") + '"></div><b>' + fmt(o[k]) + "</b></div>"; }).join(""); };
    var wk = {};
    Object.keys(byW).forEach(function (k) { wk[dn[k]] = byW[k]; });
    var wl = dn.filter(function (k) { return wk[k] != null; });
    var best = wl.slice().sort(function (a, b) { return wk[b] - wk[a]; });
    $("#d").innerHTML = '<div class="grid g4"><div class="card kpi"><div class="l">Faturamento total</div><div class="v">' + fmt(tot) + '</div></div><div class="card kpi"><div class="l">Quantidade vendida</div><div class="v">' + num(qt) + '</div></div><div class="card kpi"><div class="l">Nº de vendas</div><div class="v">' + num(ts) + '</div></div><div class="card kpi"><div class="l">Ticket médio</div><div class="v">' + fmt(tot / ts) + '</div></div></div><div class="card"><h2>Evolução das vendas</h2><div class="seg">' + ["dia", "semana", "mês"].map(function (g) { return '<button class="' + (F.gran == g ? "" : "sec") + '" onclick="F.gran=\'' + g + '\';draw()">Por ' + g + "</button>"; }).join("") + '</div><div class="wrap" style="margin-top:12px">' + line(R) + '</div></div><div class="grid g2"><div class="card"><h2>Produtos mais vendidos</h2>' + bars(byP, pl.slice(0, 5), mx(byP)) + '</div><div class="card"><h2>Produtos com menor saída</h2>' + bars(byP, pl.slice(-3).reverse(), mx(byP), "var(--warn)") + '</div><div class="card"><h2>Desempenho por categoria</h2>' + bars(byC, cl, mx(byC), "var(--accent2)") + '</div><div class="card"><h2>Movimento por dia da semana</h2>' + bars(wk, wl, mx(wk)) + '<p class="m" style="margin-top:10px">Maior movimento: <b>' + best[0] + "</b> · Menor: <b>" + best[best.length - 1] + "</b></p></div></div>";
}
function line(R) {
    var g = F.gran, m = grp(R, function (x) {
        var d = x.d; if (g == "dia")
            return d.toISOString().slice(0, 10); if (g == "mês")
            return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); var s = new Date(d); s.setDate(d.getDate() - d.getDay()); return s.toISOString().slice(0, 10);
    }), ks = Object.keys(m).sort(), v = ks.map(function (k) { return m[k]; }), M = Math.max.apply(null, v) || 1, w = 640, h = 220, pl = 50, pb = 26, pt = v.map(function (y, i) { return [pl + (v.length > 1 ? i * (w - pl - 10) / (v.length - 1) : 0), 10 + (h - pb - 10) * (1 - y / M)]; });
    var d = pt.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" "), s = '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Evolução das vendas">';
    for (var i = 0; i <= 3; i++) {
        var y = 10 + (h - pb - 10) * i / 3;
        s += '<line x1="' + pl + '" x2="' + w + '" y1="' + y + '" y2="' + y + '" stroke="var(--border)"/><text x="4" y="' + (y + 4) + '" font-size="11" fill="var(--muted)">' + Math.round(M * (1 - i / 3)) + "</text>";
    }
    s += '<path d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="2.5"/>';
    [0, Math.floor((ks.length - 1) / 2), ks.length - 1].forEach(function (i) { s += '<text x="' + pt[i][0] + '" y="' + (h - 6) + '" font-size="11" fill="var(--muted)" text-anchor="middle">' + ks[i].slice(g == "mês" ? 0 : 5).split("-").reverse().join("/") + "</text>"; });
    return s + "</svg>";
}
window.addEventListener("hashchange", go);
go();
