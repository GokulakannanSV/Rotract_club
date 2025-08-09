document.addEventListener("DOMContentLoaded", () => {
    const statsUrl = "http://localhost:3000/counters/1";

    function animateStat(el, target) {
        let count = 0;
        const duration = 1000;
        const increment = target / (duration / 16);

        function update() {
            count += increment;
            if (count >= target) {
                el.textContent = target + "+";
            } else {
                el.textContent = Math.floor(count) + "+";
                requestAnimationFrame(update);
            }
        }

        update();
    }

    fetch(statsUrl)
        .then(res => res.json())
        .then(data => {
            animateStat(document.getElementById("projects-count"), data.projects);
            animateStat(document.getElementById("members-count"), data.members);
            animateStat(document.getElementById("years-count"), data.years);
        });
});
