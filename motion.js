// ==========================================
// 1. خلفية الغروب + المياه + العشب المتحرك
// ==========================================
const canvas = document.getElementById("sunset-bg");
const ctx = canvas ? canvas.getContext("2d") : null;

let blades = [];
const bladeCount = 180;
let time = 0;

function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function createBlade(startAtWater = false) {
    return {
        xOffset: (Math.random() - 0.5) * 2.5,
        z: startAtWater ? 0.02 : Math.random(),
        height: 22 + Math.random() * 28,
        swayPhase: Math.random() * Math.PI * 2,
        speed: 0.0035 + Math.random() * 0.0025,
        goldTint: Math.random() > 0.35
    };
}

for (let i = 0; i < bladeCount; i++) {
    blades.push(createBlade(false));
}

function drawSunset(horizonY) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#0b0719");
    sky.addColorStop(0.38, "#3b123c");
    sky.addColorStop(0.72, "#9a2632");
    sky.addColorStop(0.92, "#ea580c");
    sky.addColorStop(1, "#fcd34d");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, horizonY);

    ctx.save();
    for (let i = 0; i < 4; i++) {
        const cloudX = ((canvas.width * (0.2 + i * 0.25) + time * 0.008 * (i + 1)) % (canvas.width + 300)) - 150;
        const cloudY = horizonY * (0.35 + (i % 2) * 0.2);
        const cloudGrad = ctx.createRadialGradient(cloudX, cloudY, 10, cloudX, cloudY, 160);
        cloudGrad.addColorStop(0, "rgba(251, 146, 60, 0.14)");
        cloudGrad.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = cloudGrad;
        ctx.fillRect(cloudX - 160, cloudY - 40, 320, 80);
    }
    ctx.restore();

    const sunX = canvas.width * 0.5;
    const sunY = horizonY - canvas.height * 0.015;
    const sunRadius = Math.min(canvas.width, canvas.height) * 0.075;

    const outerGlow = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.5, sunX, sunY, sunRadius * 5.5);
    outerGlow.addColorStop(0, "rgba(254, 243, 199, 0.7)");
    outerGlow.addColorStop(0.25, "rgba(251, 146, 60, 0.35)");
    outerGlow.addColorStop(0.6, "rgba(180, 40, 40, 0.12)");
    outerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 5.5, 0, Math.PI * 2);
    ctx.fill();

    const sunCore = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.1, sunX, sunY, sunRadius);
    sunCore.addColorStop(0, "#ffffff");
    sunCore.addColorStop(0.65, "#fef08a");
    sunCore.addColorStop(1, "#f59e0b");

    ctx.fillStyle = sunCore;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();
}

function drawWater(horizonY, waterEndY) {
    const waterHeight = waterEndY - horizonY;

    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, waterEndY);
    waterGrad.addColorStop(0, "#431426");
    waterGrad.addColorStop(0.45, "#1e1226");
    waterGrad.addColorStop(1, "#0a1412");

    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, canvas.width, waterHeight);

    const sunX = canvas.width * 0.5;
    const rippleSteps = 34;

    for (let i = 0; i < rippleSteps; i++) {
        const progress = i / rippleSteps;
        const y = horizonY + progress * waterHeight;

        const waveShift = Math.sin(time * 0.004 + i * 0.7) * (4 + progress * 18);
        const shimmerWidth = (18 + progress * 95) * (0.7 + 0.3 * Math.sin(time * 0.006 + i * 1.3));
        const alpha = (1 - progress * 0.75) * 0.55;

        ctx.fillStyle = i % 2 === 0
            ? `rgba(254, 240, 138, ${alpha})`
            : `rgba(251, 146, 60, ${alpha * 0.85})`;

        ctx.beginPath();
        ctx.ellipse(sunX + waveShift, y, shimmerWidth, 1.5 + progress * 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawGrass(waterEndY) {
    const groundGrad = ctx.createLinearGradient(0, waterEndY, 0, canvas.height);
    groundGrad.addColorStop(0, "#0b1913");
    groundGrad.addColorStop(1, "#030806");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, waterEndY, canvas.width, canvas.height - waterEndY);

    blades.sort((a, b) => a.z - b.z);

    const centerX = canvas.width * 0.5;
    const groundHeight = canvas.height - waterEndY;

    for (let i = 0; i < blades.length; i++) {
        const b = blades[i];

        b.z -= b.speed * (0.4 + b.z * 1.35);
        if (b.z <= 0.01) {
            blades[i] = createBlade(true);
            continue;
        }

        const perspective = Math.pow(b.z, 1.6);
        const baseX = centerX + b.xOffset * canvas.width * (0.22 + perspective * 0.85);
        const baseY = waterEndY + perspective * groundHeight;

        const bladeH = b.height * (0.22 + perspective * 1.65);
        const bladeW = 2 + perspective * 7.5;

        const sway = Math.sin(time * 0.003 + b.swayPhase) * (3 + perspective * 15);
        const tipX = baseX + sway;
        const tipY = baseY - bladeH;

        const bladeGrad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
        bladeGrad.addColorStop(0, "#06120c");
        bladeGrad.addColorStop(0.6, "#153824");
        bladeGrad.addColorStop(1, b.goldTint ? "#f59e0b" : "#65a30d");

        ctx.fillStyle = bladeGrad;
        ctx.beginPath();
        ctx.moveTo(baseX - bladeW * 0.5, baseY);
        ctx.quadraticCurveTo(baseX + sway * 0.45, baseY - bladeH * 0.5, tipX, tipY);
        ctx.quadraticCurveTo(baseX + bladeW * 0.5 + sway * 0.45, baseY - bladeH * 0.5, baseX + bladeW * 0.5, baseY);
        ctx.closePath();
        ctx.fill();
    }
}

function animate(now) {
    if (!ctx) return;
    time = now || 0;
    const horizonY = canvas.height * 0.46;
    const waterEndY = canvas.height * 0.62;

    drawSunset(horizonY);
    drawWater(horizonY, waterEndY);
    drawGrass(waterEndY);

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// ==========================================
// 2. منطق إضافة المهارات وإظهار باقي الصفحة
// ==========================================
const form = document.getElementById("skill-form");
const input = document.getElementById("skill-input");
const skillsList = document.getElementById("skills-list");
const restOfSite = document.getElementById("rest-of-site");
const mainNav = document.getElementById("main-nav");
const introScreen = document.querySelector(".intro-screen");

if (form && input && skillsList) {
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const skillText = input.value.trim();
        if (skillText === "") return;

        // إضافة المهارة كعنصر <li>
        const li = document.createElement("li");
        li.textContent = skillText;
        skillsList.appendChild(li);

        // إظهار باقي الموقع والـ nav
        if (restOfSite) restOfSite.classList.remove("hidden");
        if (mainNav) mainNav.classList.remove("hidden");

        // تصغير شاشة البداية لظهور الأقسام تحتها
        if (introScreen) {
            introScreen.style.minHeight = "auto";
            introScreen.style.paddingTop = "48px";
        }

        // تفريغ خانة الإدخال والتركيز عليها تاني
        input.value = "";
        input.focus();
    });
}