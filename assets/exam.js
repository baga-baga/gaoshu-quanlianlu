/* exam.js: 期末复习. What the past paper and the teacher's last lesson point at, in the order of marks, each with its question, its answer and links to the stations that teach it.
   To add a point: one more entry in PARTS. k is what the reader's ticks are stored under (gs-exam), so keep it once published. */
(window.GSX = window.GSX || []).push(function (GS) {
  'use strict';
  const { G, $, $$, esc, el, LS, rd, nm, math } = GS, R = String.raw;
  const sec = {}; G.sections.forEach(s => { sec[s.id] = s; });

  // go: a station id, an anchor id, or 'section-id:12' for 例 12 of that section
  // bk: [page in the book, the likely question, answer]; the book's own text was never seen, only its page numbers
  const PARTS = [
    { id: 'app', t: '应用题', pt: 20, note: '两题各 10 分，步骤固定，照着写就有分。', list: [
      { k: 'max', t: '最值应用题', src: ['应用 1 · 10 分'], pg: ['P153 例 4'], say: R`<ol><li>转化成数学问题：设变量，把题目给的条件写成等式。</li><li>写目标函数：用那个等式消元，只留一个变量，并写出它的范围。</li><li>求最值：令导数为 0 求驻点，再写一句理由。$S''>0$ 且驻点唯一，它就是最小值点。</li><li>回答实际问题，带单位。</li></ol>`,
        qa: [[R`圆柱形瓶子容积 432 cm³，底面半径 $r$ 和高 $h$ 各为多少时表面积最小？`, R`由 $\pi r^2h=432$ 得 $h=\dfrac{432}{\pi r^2}$，所以 $$S(r)=2\pi r^2+\frac{864}{r}\quad(r>0).$$ 令 $S'(r)=4\pi r-\dfrac{864}{r^2}=0$，得 $r=\dfrac{6}{\sqrt[3]{\pi}}\approx4.10$。<br> $S''(r)=4\pi+\dfrac{1728}{r^3}>0$，驻点唯一，所以它是最小值点，此时 $h=2r\approx8.19$。<br>答：底面半径约 4.10 cm、高约 8.19 cm 时表面积最小。`]],
        go: [['s34-monotone-convex:12', '圆柱罐，和真题同一道，容积换成了字母 V'], ['meth-global-extrema'], ['prop-s34-unique-extremum']] },
      { k: 'area', t: '定积分求面积', src: ['应用 2 · 10 分'], pg: ['P270 例 2'], say: R`<ol><li>求交点，定积分区间。</li><li>写出面积对应的定积分。竖着切是“上减下”，横着切是“右减左”，挑不用分段的那种。</li><li>实际问题加单位。</li></ol>`,
        qa: [[R`椭圆 $\dfrac{x^2}{9}+\dfrac{y^2}{16}=1$（单位：米）围成的草坪，面积约是多少？`, R`由对称性，算第一象限再乘 4： $$\begin{aligned}S&=4\int_0^3\frac43\sqrt{9-x^2}\dx=\frac{16}{3}\cdot\frac{9\pi}{4}\\&=12\pi\approx37.7\ (\text{m}^2).\end{aligned}$$ 中间那个积分是半径为 3 的四分之一圆。用椭圆面积公式 $\pi ab=\pi\cdot3\cdot4$ 检查，对得上。`],
          [R`板书：$y=9-x^2$ 与 $x$ 轴围成的面积。`, R`交点 $x=\pm3$， $$\begin{aligned}S&=\int_{-3}^{3}(9-x^2)\dx\\&=2\left[9x-\frac{x^3}{3}\right]_0^3=36.\end{aligned}$$`]],
        bk: [['P270 例 2', R`求 $y^2=2x$ 与 $y=x-4$ 围成的面积。`, R`交点 $(2,-2)$、$(8,4)$，对 $y$ 积分，面积 18。`]],
        go: [['s61-geometry:1', 'y² = 2x 与 y = x − 4 围成的面积'], ['s61-geometry:3', '椭圆、摆线、星形线的面积'], ['form-area-cartesian']] }] },

    { id: 'talk', t: '讨论题', pt: 10, note: '一题，分段函数在分界点的连续性和可导性。', list: [
      { k: 'piece', t: '分界点处连续吗，可导吗', src: ['讨论题 · 10 分'], pg: ['课件练习题四'], say: R`<p>两问都回到定义。连续看 $\lim\limits_{x\to x_0}f(x)$ 等不等于 $f(x_0)$；可导看 $\lim\limits_{x\to x_0}\dfrac{f(x)-f(x_0)}{x-x_0}$ 存不存在。分界点两侧的式子不同，就左右分开算，两边相等才成立。</p><p>别先求出 $x\ne0$ 时的导函数再代 0。这道题的导函数里有 $\cos\frac1x$，极限不存在，会误判成不可导。</p>`,
        qa: [[R`讨论 $f(x)=\begin{cases}x^2\sin\dfrac1x,&x\ne0\\0,&x=0\end{cases}$ 在 $x=0$ 处的连续性和可导性。`, R`连续：$x^2\to0$，$\sin\frac1x$ 有界，所以 $\lim\limits_{x\to0}x^2\sin\dfrac1x=0=f(0)$。<br>可导： $$\begin{aligned}f'(0)&=\lim_{x\to0}\frac{x^2\sin\frac1x-0}{x}\\&=\lim_{x\to0}x\sin\frac1x=0.\end{aligned}$$ 常见变式是把 $x^2$ 换成 $x$：$x\sin\frac1x$ 在 0 处连续，但差商变成 $\sin\frac1x$，极限不存在，所以不可导。`]],
        go: [['s21-derivative:4', 'xᵏ sin(1/x)，k 取多少才连续、可导'], ['meth-piecewise-deriv'], ['s22-rules:13', '定 a、b，让分段函数可导']] },
      { k: 'rel', t: '可导、连续、有极限的关系', src: [], pg: ['最后一张课件'], say: R`<p>可导能推出连续，连续能推出有极限，反过来都不成立。一元函数里可导和可微等价。</p><ul><li>$y=|x|$ 在 $x=0$ 连续，左导数 $-1$、右导数 $1$，不可导。</li><li>$y=\dfrac{x^2-1}{x-1}$ 在 $x=1$ 有极限 2，但没有定义，不连续。</li></ul>`,
        go: [['thm-diff-cont'], ['def-continuity'], ['thm-differentiable-iff']] }] },

    { id: 'prove', t: '证明题', pt: 10, note: '一题，10 分全在“令 F 等于什么”。', list: [
      { k: 'aux', t: '构造辅助函数，用罗尔定理', src: ['证明题 · 10 分'], pg: [], say: R`<p>把要证的等式移成“$\cdots=0$”，认出左边是哪个 $F$ 的导数，再对 $F$ 用罗尔定理。</p><div class="tbl"><table><tr><th>移项后</th><th>令 $F(x)=$</th></tr><tr><td>$f(c)+c\,f'(c)=0$</td><td>$x\,f(x)$</td></tr><tr><td>$n\,f(c)+c\,f'(c)=0$</td><td>$x^n f(x)$</td></tr><tr><td>$c\,f'(c)-f(c)=0$</td><td>$f(x)/x$</td></tr><tr><td>$f'(c)+k\,f(c)=0$</td><td>$\e^{kx}f(x)$</td></tr></table></div><p>闭区间连续、开区间可导、两端值相等，这三条都要写在卷子上。</p>`,
        qa: [[R`$f(x)$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可微，$f(0)=1$，$f(1)=0$。证明存在 $c\in(0,1)$，使 $f'(c)=-\dfrac{f(c)}{c}$。`, R`令 $F(x)=x\,f(x)$，则 $F$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导。<br>$F(0)=0\cdot f(0)=0$，$F(1)=1\cdot f(1)=0$，所以 $F(0)=F(1)$。<br>由罗尔定理，至少存在一点 $c\in(0,1)$，使 $F'(c)=f(c)+c\,f'(c)=0$。<br>因为 $c\ne0$，所以 $f'(c)=-\dfrac{f(c)}{c}$。证毕。`]],
        go: [['s31-mvt:11', '证 ξf′(ξ) + 2f(ξ) = 0，和真题只差一个 2'], ['meth-aux-fn'], ['thm-rolle']] },
      { k: 'root', t: '方程的根的存在问题', src: [], pg: ['P129 第 8 题'], say: R`<p>老师的提示是“证明题转化成方程的根的存在问题”。</p><ul><li>证有根：令 $F(x)$ 等于方程左边减右边，$F$ 在闭区间连续、两端异号，用零点定理。</li><li>证只有一个根：再证 $F$ 单调；或者假设有两个根，用罗尔定理推出矛盾。</li><li>证 $F'(x)=0$ 有根：找两个点使 $F$ 的值相等，用罗尔定理。</li></ul>`,
        go: [['s31-mvt:3', 'x⁵ + x − 1 = 0 有且只有一个正根'], ['s31-mvt:2', '不求导，数 f′(x) = 0 有几个根'], ['meth-s15-roots']] }] },

    { id: 'calc', t: '计算题', pt: 30, note: '六题各 5 分：极限两题，其余四类各一题。', list: [
      { k: 'lim', t: '求极限：先代换，再洛必达', src: ['计算 1、2 · 10 分'], pg: ['P133 例 10'], say: R`<p>顺序是：判断类型，做等价无穷小代换，把极限不为 0 的因子分离出去，最后才求导。洛必达只能用在 $\frac00$ 和 $\frac\infty\infty$ 上，每求一次导都重新看一眼类型。</p><p>代换只能换乘除的因子。分子是 $\tan x-x$ 时，把 $\tan x$ 单独换成 $x$ 会得到 0，是错的。</p>`,
        qa: [[R`$\lim\limits_{x\to0^+}\dfrac{\ln\tan7x}{\ln\tan4x}$`, R`$\frac\infty\infty$ 型，用洛必达： $$\begin{aligned}&\lim_{x\to0^+}\frac{7\sec^27x/\tan7x}{4\sec^24x/\tan4x}\\={}&\lim_{x\to0^+}\frac{7\tan4x}{4\tan7x}\cdot\frac{\cos^24x}{\cos^27x}\\={}&\frac{7\cdot4}{4\cdot7}=1.\end{aligned}$$`],
          [R`$\lim\limits_{x\to0}\dfrac{\sqrt{1+x^2}-1}{1-\cos x}$`, R`$\sqrt{1+x^2}-1\sim\dfrac{x^2}2$，$1-\cos x\sim\dfrac{x^2}2$，极限是 1。`],
          [R`板书：$\lim\limits_{x\to0}\dfrac{\tan x-x}{x^3}$`, R`$$\lim_{x\to0}\frac{\sec^2x-1}{3x^2}=\lim_{x\to0}\frac{\tan^2x}{3x^2}=\frac13.$$ 所以 $\tan x-x\sim\dfrac{x^3}3$，可以当公式用。`]],
        bk: [['P133 例 10', R`$\lim\limits_{x\to0}\dfrac{\tan x-x}{x^2\sin x}$`, R`先把分母的 $\sin x$ 换成 $x$，就是上面那道板书题，答案 $\dfrac13$。`]],
        go: [['s32-lhopital:4', 'ln sin3x 比 ln sin x，和真题一个模子'], ['meth-s32-best-practice'], ['s14-trap', '加减法里的代换陷阱'], ['s14-table', '等价无穷小总表']] },
      { k: 'param', t: '参数方程求导', src: ['计算 3 · 5 分'], pg: ['P107 第 10(2) 题'], say: R`<p>$\dfrac{\d y}{\d x}=\dfrac{y'(t)}{x'(t)}$，先化到最简。求二阶导时把一阶导对 $t$ 求导，还要再除以一次 $x'(t)$，这个除法最容易漏。</p>`,
        qa: [[R`$x=\ln(1+t^2)$，$y=t+\arctan t$，求 $\dfrac{\d y}{\d x}$。`, R`$$\frac{\d y}{\d x}=\frac{1+\frac1{1+t^2}}{\frac{2t}{1+t^2}}=\frac{t^2+2}{2t}.$$`]],
        bk: [['P107 第 10(2) 题', R`$x=\ln(1+t^2)$，$y=t-\arctan t$，求 $\dfrac{\d^3y}{\d x^3}$。`, R`一阶 $\dfrac t2$，二阶 $\dfrac{1+t^2}{4t}$，三阶 $\dfrac{t^4-1}{8t^3}$。`]],
        go: [['s23-higher:13', 'x = ln(1 + t²)，y = t − arctan t，求到二阶'], ['meth-param-diff']] },
      { k: 'impl', t: '隐函数求导', src: ['计算 4 · 5 分'], pg: ['P100 例 4'], say: R`<p>方程两边对 $x$ 求导，把 $y$ 当成 $x$ 的函数，碰到 $y$ 就多乘一个 $y'$，最后解出 $y'$。求二阶导时对 $y'$ 的式子再求一次，里面的 $y'$ 用刚才的结果代掉。</p>`,
        qa: [[R`$x^2+\sin y-y+3=0$，求 $\dfrac{\d y}{\d x}$。`, R`$2x+\cos y\cdot y'-y'=0$，所以 $y'=\dfrac{2x}{1-\cos y}$。`]],
        bk: [['P100 例 4', R`$x-y+\dfrac12\sin y=0$，求 $\dfrac{\d^2y}{\d x^2}$。`, R`$y'=\dfrac{2}{2-\cos y}$，$y''=\dfrac{-4\sin y}{(2-\cos y)^3}$。`]],
        go: [['s23-higher:9', 'eʸ + xy = e，求 y′(0) 和 y″(0)'], ['meth-implicit-diff']] },
      { k: 'indef', t: '不定积分：分部、凑微分、多项式除法', src: ['计算 5 · 5 分'], pg: ['P216 第 2(1) 题'], say: R`<ul><li>多项式乘指数或三角，让多项式当 $u$；多项式乘对数或反三角，让后者当 $u$。</li><li>同时看见 $\frac1x$ 和 $\ln x$，把 $\frac1x\dx$ 凑成 $\d(\ln x)$。凑微分就是第一类换元法，这套真题没考，课件单独写了。</li><li>分子次数不低于分母，先做多项式除法。</li><li>结果写 $+C$。</li></ul>`,
        qa: [[R`$\displaystyle\int x\e^{2x}\dx$`, R`取 $u=x$，$\d v=\e^{2x}\dx$： $$\begin{aligned}\int x\e^{2x}\dx&=\frac12x\e^{2x}-\frac12\int\e^{2x}\dx\\&=\frac12x\e^{2x}-\frac14\e^{2x}+C.\end{aligned}$$`],
          [R`板书：$\displaystyle\int\frac{\d x}{x(1+2\ln x)}$`, R`$$\begin{aligned}&\frac12\int\frac{\d(1+2\ln x)}{1+2\ln x}\\={}&\frac12\ln|1+2\ln x|+C.\end{aligned}$$`],
          [R`板书：$\displaystyle\int\frac{x^3}{x+3}\dx$`, R`先除：$\dfrac{x^3}{x+3}=x^2-3x+9-\dfrac{27}{x+3}$，所以 $$\frac{x^3}3-\frac{3x^2}2+9x-27\ln|x+3|+C.$$`]],
        go: [['s41-antiderivative:7', '第 (3) 小题就是板书那道'], ['meth-parts-choice'], ['s42-parts-rational:8', '∫x³e²ˣ dx，一张表连做三次分部'], ['meth-rational-int']] },
      { k: 'def', t: '定积分：换元必换限', src: ['计算 6 · 5 分'], pg: [], say: R`<p>看见 $\sqrt{a^2-x^2}$ 就令 $x=a\sin t$，上下限一起换成 $t$ 的，算完不用换回 $x$。</p>`,
        qa: [[R`$\displaystyle\int_0^1\sqrt{4-x^2}\dx$`, R`令 $x=2\sin t$，$x$ 从 0 到 1，$t$ 从 0 到 $\frac\pi6$： $$\begin{aligned}\int_0^{\pi/6}4\cos^2t\dt&=\Big[2t+\sin2t\Big]_0^{\pi/6}\\&=\frac\pi3+\frac{\sqrt3}2.\end{aligned}$$`]],
        go: [['s52-ftc:6', '第 (1) 小题：∫₀ᵃ√(a² − x²) dx'], ['thm-def-subst'], ['meth-trig-sub']] }] },

    { id: 'fill', t: '填空题', pt: 20, note: '十空各 2 分，每空一个小考点，会就是十几秒的事。', list: [
      { k: 'two', t: '两个重要极限', src: ['填空 1'], pg: ['最后一张课件'], say: R`<p>$\lim\limits_{x\to0}\dfrac{\sin x}x=1$，$\lim\limits_{x\to\infty}\Big(1+\dfrac1x\Big)^x=\lim\limits_{x\to0}(1+x)^{\frac1x}=\e$。用第二个时，底数里的小量和指数要互为倒数，不是就凑。</p><div class="tbl"><table><tr><th></th><th>$x\to0$</th><th>$x\to\infty$</th></tr><tr><td>$\dfrac{\sin x}x$</td><td>1</td><td>0</td></tr><tr><td>$x\sin\dfrac1x$</td><td>0</td><td>1</td></tr></table></div>`,
        qa: [[R`$\lim\limits_{n\to\infty}\Big(1+\dfrac1{n+1}\Big)^n$`, R`凑成 $\Big(1+\dfrac1{n+1}\Big)^{n+1}\Big/\Big(1+\dfrac1{n+1}\Big)\to\e$。`]],
        go: [['s13-criteria:9', '四道凑 e 的题'], ['thm-e-limit'], ['thm-sinx-x']] },
      { k: 'disc', t: '间断点的类型', src: ['填空 2'], pg: ['P57 例 5'], say: R`<p>算左极限和右极限。两个都存在是第一类：相等叫可去，不等叫跳跃。至少一个不存在是第二类：趋于无穷叫无穷间断点，来回振荡叫振荡间断点。</p>`,
        qa: [[R`$x=\dfrac\pi2$ 是 $f(x)=\tan x$ 的第几类间断点？`, R`第二类。$x\to\frac\pi2$ 时 $\tan x$ 趋于无穷。`]],
        go: [['s15-disc-zoo', '间断点图鉴，可以放大看左右两侧'], ['s15-continuity:1', '一道题里判断三个间断点'], ['def-discontinuity']] },
      { k: 'asym', t: '渐近线', src: ['填空 3'], pg: [], say: R`<p>水平渐近线看 $x\to\infty$ 时 $y$ 的极限；铅直渐近线看分母为 0 的点，$y$ 是否趋于无穷。</p>`,
        qa: [[R`$y=\dfrac1{x-2}$ 的水平渐近线。`, R`$y=0$。另外它有铅直渐近线 $x=2$，别填反。`]],
        go: [['def-asymptote'], ['s35-graph-curvature:1', '求全部渐近线的两道题']] },
      { k: 'tan', t: '切线和法线', src: ['填空 4'], pg: ['P79 例 8'], say: R`<p>切线斜率是 $f'(x_0)$，法线斜率是 $-\dfrac1{f'(x_0)}$，都过点 $(x_0,f(x_0))$。</p>`,
        qa: [[R`$f(x)=\e^x$ 在点 $(0,1)$ 处的法线方程。`, R`$f'(0)=1$，法线斜率 $-1$，$y=-x+1$。`]],
        bk: [['P79 例 8', R`$y=\dfrac1x$ 在点 $\Big(\dfrac12,2\Big)$ 处的切线和法线。`, R`切线 $4x+y-4=0$，法线 $2x-8y+15=0$。`]],
        go: [['s21-derivative:5', '在某点的切线，和过某点的切线'], ['def-tangent']] },
      { k: 'order', t: '无穷小的比较', src: ['填空 5'], pg: [], say: R`<p>两个无穷小相除看极限：0 是高阶，非零常数是同阶，等于 1 是等价，$\infty$ 是低阶。</p>`,
        qa: [[R`$x\to0$ 时，$x^2$ 是 $1-\cos x$ 的什么阶无穷小？`, R`同阶。$\dfrac{x^2}{1-\cos x}\to2$，不等于 1，所以不等价。`]],
        go: [['def-infinitesimal-order'], ['form-equiv-trig']] },
      { k: 'defd', t: '用导数定义求极限', src: ['填空 6'], pg: ['P81 第 6(1) 题'], say: R`<p>拆成几个标准差商 $\dfrac{f(a+\square)-f(a)}{\square}$，分母和括号里的增量必须完全一样，差的系数补到外面。</p>`,
        qa: [[R`$f$ 在 $x=a$ 可导，求 $\lim\limits_{h\to0}\dfrac{f(a+h)-f(a-2h)}h$。`, R`$$\begin{aligned}&\lim_{h\to0}\frac{f(a+h)-f(a)}h\\&+2\lim_{h\to0}\frac{f(a-2h)-f(a)}{-2h}\\={}&f'(a)+2f'(a)=3f'(a).\end{aligned}$$`]],
        bk: [['P81 第 6(1) 题', R`$\lim\limits_{h\to0}\dfrac{f(x_0-h)-f(x_0)}h$`, R`$-f'(x_0)$`]],
        go: [['s21-derivative:6', '两端都在动的差商'], ['prop-s21-increment-variants']] },
      { k: 'dy', t: '求导、微分、抽象函数的二阶导', src: ['填空 7、8'], pg: [], say: R`<p>题目要 $\d y$ 就写 $f'(x)\dx$，漏了 $\d x$ 这空没分。抽象函数照样用链式法则，$f(x)$ 的导数写 $f'(x)$。</p>`,
        qa: [[R`$y=x\sqrt{1-x^2}+\arcsin x$，求 $\d y$。`, R`$y'=\sqrt{1-x^2}-\dfrac{x^2}{\sqrt{1-x^2}}+\dfrac1{\sqrt{1-x^2}}=2\sqrt{1-x^2}$，所以 $\d y=2\sqrt{1-x^2}\dx$。`],
          [R`$f''(x)$ 存在，$y=\ln f(x)$，求 $\dfrac{\d^2y}{\d x^2}$。`, R`$y'=\dfrac{f'(x)}{f(x)}$，再用商的法则：$y''=\dfrac{f(x)f''(x)-[f'(x)]^2}{[f(x)]^2}$。`]],
        go: [['thm-chain-rule'], ['thm-differentiable-iff'], ['form-deriv-table']] },
      { k: 'geo', t: '用几何意义和奇偶性算定积分', src: ['填空 9'], pg: [], say: R`<p>$\sqrt{a^2-x^2}$ 是上半圆。对称区间上，奇函数积分为 0，偶函数算一半再乘 2。</p>`,
        qa: [[R`$\displaystyle\int_{-a}^{a}\sqrt{a^2-x^2}\dx$（$a>0$）`, R`半径为 $a$ 的上半圆面积，$\dfrac{\pi a^2}2$。`]],
        go: [['s51-def-geo', '定积分的几何意义'], ['prop-symmetry']] },
      { k: 'var', t: '变限积分求导', src: ['填空 10'], pg: ['P238 第 5(1) 题'], say: R`<p>上限代入乘上限的导数，减去下限代入乘下限的导数： $$\begin{aligned}&\left[\int_{b(x)}^{a(x)}f(t)\dt\right]'\\={}&f[a(x)]\,a'(x)-f[b(x)]\,b'(x).\end{aligned}$$</p>`,
        qa: [[R`$\dfrac{\d}{\d x}\displaystyle\int_{\cos x}^1\e^t\dt$`, R`变量在下限，带负号：$-\e^{\cos x}\cdot(-\sin x)=\sin x\cdot\e^{\cos x}$。`]],
        bk: [['P238 第 5(1) 题', R`$\dfrac{\d}{\d x}\displaystyle\int_0^{x^2}\sqrt{1+t^2}\dt$`, R`$2x\sqrt{1+x^4}$`]],
        go: [['form-var-limit-deriv'], ['s52-ftc:3', '上下限都在动的三道题']] }] },

    { id: 'tf', t: '判断题', pt: 10, note: '五题各 2 分，考定理的条件和方向。', list: [
      { k: 'dom', t: '定义域', src: ['判断 1'], pg: ['P17 第 13 题'], say: R`<p>复合函数求定义域，就是让里层的值落在外层的定义域里。端点取不取得到要单独看。</p>`,
        qa: [[R`判断：$y=\arcsin(x-3)$ 的定义域为 $(2,4)$。`, R`错。$-1\le x-3\le1$，端点取得到，是闭区间 $[2,4]$。`]],
        bk: [['P17 第 13 题', R`$f(x)$ 的定义域是 $[0,1]$，求 $f(x^2)$ 的定义域。`, R`板书写了 $0\le x^2\le1$，得 $[-1,1]$。`]],
        go: [['def-composite'], ['def-inv-trig']] },
      { k: 'seq', t: '数列极限的邻域说法', src: ['判断 3'], pg: [], say: R`<p>$x_n\to a$ 的意思是：$a$ 的任何一个邻域，外面最多剩有限项。</p>`,
        qa: [[R`判断：$\{x_n\}$ 收敛于 $a$，则 $a$ 的邻域之外，数列的点可能有有限多个，也可能有无穷多个。`, R`错。只能有有限多个。`]],
        go: [['prop-s11-nbhd'], ['def-seq-limit']] },
      { k: 'int', t: '连续、有界、可积谁推谁', src: ['判断 2、4'], pg: [], say: R`<p>闭区间上，连续能推出可积，可积能推出有界，反过来都不成立。$f$ 连续能推出 $|f|$ 连续，反过来也不成立。</p>`,
        qa: [[R`判断：$f(x)$ 在 $[a,b]$ 上连续，则 $|f(x)|$ 在 $[a,b]$ 上连续。`, R`对。`], [R`判断：$f(x)$ 在 $[a,b]$ 上有界，是它在 $[a,b]$ 可积的必要条件。`, R`对。可积一定有界；有界不一定可积，所以只是必要条件。`]],
        go: [['thm-integrable-bounded'], ['thm-cont-integrable'], ['prop-s51-dirichlet']] },
      { k: 'ext', t: '极值点和拐点', src: ['判断 5'], pg: ['P148 第 10(2) 题', '最后一张课件'], say: R`<p>极值点：找 $f'(x)=0$ 和 $f'(x)$ 不存在的点，看两侧 $f'$ 变不变号，左正右负极大，左负右正极小。拐点：同样的步骤，$f'$ 换成 $f''$。极值点写 $x$ 的值，拐点写坐标。</p>`,
        qa: [[R`判断：$f$ 在 $x_0$ 二阶可导，则 $(x_0,f(x_0))$ 为拐点的必要条件是 $f''(x_0)=0$。`, R`对。反过来不成立，$y=x^4$ 在 $x=0$ 处二阶导为 0，但不是拐点。`]],
        bk: [['P148 第 10(2) 题', R`$y=x\e^{-x}$ 的凹凸区间和拐点。`, R`$(-\infty,2]$ 上凸，$[2,+\infty)$ 上凹，拐点 $(2,2\e^{-2})$。`]],
        go: [['s34-monotone-convex:9', '求极值，两种判别法都用上'], ['s34-monotone-convex:17', '求凹凸区间与拐点'], ['thm-extremum-1st'], ['thm-s34-inflection-nec']] }] },

    { id: 'more', t: '老师点了名，这套真题没考', pt: 0, note: '课件里有，手上这套卷子里没有。真题会了再来练这三个。', list: [
      { k: 'leib', t: '莱布尼茨公式求高阶导数', src: [], pg: ['P97 例 8'], say: R`<p>$(uv)^{(n)}=\sum\limits_{k=0}^n\mathrm C_n^k\,u^{(n-k)}v^{(k)}$。让求几次导就变成 0 的多项式当 $v$，后面的项全部消失。</p>`,
        bk: [['P97 例 8', R`$y=x^2\e^{2x}$，求 $y^{(20)}$。`, R`$x^2$ 求三次导就是 0，只剩三项，合并得 $2^{20}\e^{2x}(x^2+20x+95)$。`]],
        go: [['s23-higher:5', 'x²e²ˣ 的 20 阶导，完整步骤'], ['thm-leibniz'], ['form-nth-deriv']] },
      { k: 'tay', t: '泰勒公式', src: [], pg: ['P140 第 1 题'], say: R`<p>在 $x_0$ 处展开，第 $n$ 项是 $\dfrac{f^{(n)}(x_0)}{n!}(x-x_0)^n$。把多项式按 $(x-x_0)$ 的幂展开，就是逐个算这些系数。</p>`,
        bk: [['P140 第 1 题', R`把 $x^4-5x^3+x^2-3x+4$ 按 $(x-4)$ 的幂展开。`, R`$(x-4)^4+11(x-4)^3+37(x-4)^2+21(x-4)-56$。这一题把握最小，翻书时先核对。`]],
        go: [['lem-s33-poly-coeff'], ['s33-taylor:1', '√x 按 (x − 4) 的幂展开'], ['form-maclaurin']] },
      { k: 'mvt', t: '定积分中值公式', src: [], pg: ['P230'], say: R`<p>$f$ 在 $[a,b]$ 上连续，则存在 $\xi\in[a,b]$，使 $f(\xi)=\dfrac1{b-a}\displaystyle\int_a^bf(x)\dx$。右边是 $f$ 在区间上的平均值，知道平均值，乘区间长度就得到定积分。</p>`,
        go: [['thm-integral-mvt'], ['def-mean-value']] }] }
  ];
  const TABLES = [['s14-table', '等价无穷小总表'], ['form-deriv-table', '基本求导公式表'], ['form-integral-table', '基本积分表'], ['form-maclaurin', '常用麦克劳林公式']];
  const ALL = [].concat(...PARTS.map(p => p.list)), N = ALL.length;

  const raw = LS.get('gs-exam', {}), ok = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, count = () => ALL.filter(x => ok[x.k]).length;
  GS.examPg = () => { const n = count(); return n ? n + '/' + N : ''; };

  function link(x) {
    const m = /^(s\d\d-[a-z-]+):(\d+)$/.exec(x[0]), sid = m ? m[1] : G.nodes[x[0]] ? G.nodes[x[0]].s : G.anchors[x[0]], s = sec[sid], n = !m && G.nodes[x[0]], href = m ? m[1] + '-ex' + m[2] : x[0];
    const t = m ? `例 ${m[2]}：${x[1]}` : x[1] || nm(x[0]);
    return `<a class="ek-go" href="#${href}"${n && GS.canHover() ? ` data-ref="${x[0]}"` : ''} style="--accent:var(--l${s.line})">${rd(s.line)}<span><b>${esc(t)}</b><small>${esc(s.num)} ${esc(s.title)}</small></span></a>`;
  }
  const ask = (q, a) => `<details class="rv-peek"><summary>${q}</summary><div class="pb">${a}</div></details>`;
  function card(x) {
    const tags = x.src.map(t => `<span class="ek-tag">真题 ${esc(t)}</span>`).concat(x.pg.map(t => `<span class="ek-tag bk">${/^P/.test(t) ? '书上 ' : '老师 '}${esc(t)}</span>`)).join('');
    return `<section class="ek" data-k="${x.k}"><div class="ek-h"><h3>${esc(x.t)}</h3><button type="button" class="btn ek-ok" data-ok="${x.k}"></button></div><div class="ek-tags">${tags}</div>${x.say}` +
      (x.qa || []).map(q => ask(/^(板书|判断)：/.test(q[0]) ? q[0] : '真题：' + q[0], q[1])).join('') +
      (x.bk || []).map(b => ask(`书上 ${esc(b[0])}，可能是：${b[1]}`, b[2])).join('') +
      `<div class="ek-gos"><p>去站里学</p>${x.go.map(link).join('')}</div></section>`;
  }
  const page = t => +(/^P(\d+)/.exec(t) || [])[1] || 0;
  const pages = [].concat(...ALL.map(x => x.pg.filter(page).map(t => ({ t, x })))).sort((a, b) => page(a.t) - page(b.t));

  GS.page('exam', { title: '期末复习', cls: 'exam', show(v) {
    v.innerHTML = `<h1>期末复习</h1>
      <p>考点来自老师发的历年真题和最后一节课的课件、板书，按“一题值几分、套路固不固定”排先后。每个考点先看要点，自己做一遍真题再点开答案，不会就从下面的路牌跳到讲它的那一站。看完点左上角“返回”，会回到这里原来的位置。</p>
      <div class="ek-prog"><span></span><span class="ek-bar"><i></i></span><button type="button" class="btn" data-only aria-pressed="false">只看没过的</button></div>
      <div class="ek-jump">${PARTS.map(p => `<button type="button" class="btn" data-to="${p.id}">${p.pt ? `${esc(p.t.slice(0, 2))} ${p.pt} 分` : '点名没考'}</button>`).join('')}<button type="button" class="btn" data-to="tables">背公式</button></div>
      <details class="rv-peek"><summary>手边有书的话，按页码找（${pages.length} 处）</summary><div class="pb"><p>课件只写了页码和题号。下面考点里写着“可能是”的书上题目，是按同济旧版教材推的，没有对过你这一版，翻到那一页先看题目一不一样。</p><div class="ek-pages">${pages.map(p => `<button type="button" data-k="${p.x.k}"><b>${esc(p.t)}</b><span>${esc(p.x.t)}</span></button>`).join('')}</div></div></details>
      ${PARTS.map(p => `<div class="ek-part" data-part="${p.id}"><h2>${esc(p.t)}${p.pt ? `<small>${p.pt} 分</small>` : ''}</h2><p class="ek-note">${esc(p.note)}</p>${p.list.map(card).join('')}</div>`).join('')}
      <div class="ek-part" data-part="tables"><h2>考前一晚背这四张表</h2><div class="ek-gos">${TABLES.map(link).join('')}</div></div>`;
    math(v);
    const go = e => { if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    let only = false;
    function paint() {
      const n = count(), s = $('.ek-prog span', v), first = PARTS.find(p => p.list.some(x => !ok[x.k]));
      s.innerHTML = n === N ? `<b>${N} 个考点全过了。</b>找张白纸，掐着表把真题从头做一遍。` : n ? `过了 <b>${n}</b> / ${N} 个考点。下一个：${esc(first.list.find(x => !ok[x.k]).t)}` : `${N} 个考点，一个都还没过。先从应用题开始，那里一题 10 分。`;
      $('.ek-bar i', v).style.width = n / N * 100 + '%';
      $$('.ek', v).forEach(c => { const y = !!ok[c.dataset.k], b = $('.ek-ok', c); c.classList.toggle('ok', y); c.hidden = only && y; b.textContent = y ? '已过' : '这个过了'; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
      $$('.ek-part', v).forEach(p => { const c = $$('.ek', p); p.hidden = c.length > 0 && c.every(x => x.hidden); });
      $$('[data-exam]').forEach(x => { x.textContent = GS.examPg(); });
    }
    v.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.ok) { const k = t.dataset.ok; if (ok[k]) delete ok[k]; else ok[k] = Date.now(); LS.set('gs-exam', ok); paint(); }
      else if (t.dataset.to) { const p = $(`[data-part="${t.dataset.to}"]`, v); if (p.hidden) { only = false; sw(); } go(p); }
      else if (t.dataset.k) { const c = $(`.ek[data-k="${t.dataset.k}"]`, v); if (c.hidden) { only = false; sw(); } go(c); }
      else if ('only' in t.dataset) { only = !only; sw(); }
    });
    const sw = () => { const b = $('[data-only]', v); b.classList.toggle('on', only); b.setAttribute('aria-pressed', only); paint(); };
    paint();
  } });
});
