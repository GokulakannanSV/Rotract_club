AOS.init({
  duration: 800,
  once: true
});

document.addEventListener('DOMContentLoaded', function () {
  // Smooth scroll from hero to activities
  const scrollDown = document.querySelector('.scroll-down');
  if (scrollDown) {
    scrollDown.addEventListener('click', function (e) {
      e.preventDefault();
      const activitiesSection = document.querySelector('.activities-main');
      if (activitiesSection) {
        window.scrollTo({
          top: activitiesSection.offsetTop,
          behavior: 'smooth'
        });
      }
    });
  }

  // Animation for activity cards on scroll
  const activityCards = document.querySelectorAll('.activity-card');

  const animateCards = function () {
    activityCards.forEach((card, index) => {
      const cardPosition = card.getBoundingClientRect().top;
      const screenPosition = window.innerHeight / 1.2;

      if (cardPosition < screenPosition) {
        setTimeout(() => {
          card.classList.add('active');
        }, index * 200);
      }
    });
  };

  // Set initial state
  activityCards.forEach(card => {
    card.style.transition = 'all 0.6s cubic-bezier(0.215, 0.61, 0.355, 1)';
  });

  // Check on load
  animateCards();

  // Check on scroll
  window.addEventListener('scroll', animateCards);
});

const reveals = document.querySelectorAll('.reveal');
const scrollTrigger = () => {
  reveals.forEach(el => {
    const windowHeight = window.innerHeight;
    const revealTop = el.getBoundingClientRect().top;
    if (revealTop < windowHeight - 100) {
      el.classList.add('active');
    }
  });
};
window.addEventListener('scroll', scrollTrigger);
window.addEventListener('load', scrollTrigger);









async function fetchAndPopulateActivities() {
  const activitiesContainer = document.getElementById('activities-container');
  const loadingDiv = document.getElementById('loading');
  const errorDiv = document.getElementById('error');

  // Check if required elements exist
  if (!activitiesContainer || !loadingDiv || !errorDiv) {
    console.error('One or more required DOM elements are missing.');
    return;
  }

  try {
    // Fetch data from JSON server
    const response = await fetch('http://localhost:3000/activities');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const activities = await response.json();

    // Hide loading message
    loadingDiv.style.display = 'none';

    // Check if data is empty
    if (activities.length === 0) {
      errorDiv.textContent = 'No activities found.';
      return;
    }

    // Populate activities
    activities.forEach((activity, index) => {
      const activityCard = document.createElement('div');
      activityCard.className = 'activity-card animate__animated animate__fadeIn';
      const isImageRight = index % 2 !== 0;
      activityCard.innerHTML = `
        <div class="row align-items-center">
          <div class="col-lg-6 ${isImageRight ? 'order-lg-2' : 'order-lg-1'}">
            <img src="${activity.photo}" alt="${activity.title}" class="activity-img">
          </div>
          <div class="col-lg-6 ${isImageRight ? 'order-lg-1' : 'order-lg-2'}">
            <h2>${activity.title}</h2>
            <p>${activity.description}</p>
            <a href="#" class="btn btn-activity">Learn More <i class="fas fa-arrow-right"></i></a>
          </div>
        </div>
      `;
      activitiesContainer.appendChild(activityCard);
    });
  } catch (error) {
    // Hide loading message and show error
    loadingDiv.style.display = 'none';
    errorDiv.textContent = `Error fetching activities: ${error.message}`;
  }
}

// Run after DOM is fully loaded
document.addEventListener('DOMContentLoaded', fetchAndPopulateActivities);













