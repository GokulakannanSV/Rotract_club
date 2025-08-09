const CLOUDINARY_CONFIG = {
    cloudName: 'dq7bye7ve',
    uploadPreset: 'Rotract_Club'
};

const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;
const API_URL = 'http://localhost:3000/activities';


document.addEventListener('DOMContentLoaded', () => {

    // ✅ Cloudinary Configuration (edit these anytime)

    // ✅ DOM Elements
    const addActivityBtn = document.getElementById('addActivityBtn');
    const addActivityModal = document.getElementById('addActivityModal');
    const closeModalBtn = addActivityModal.querySelector('.close-modal');
    const cancelBtn = addActivityModal.querySelector('.cancel-btn');
    const activityForm = document.getElementById('activityForm');
    const photoInput = document.getElementById('activityPhoto');
    const fileNameDisplay = addActivityModal.querySelector('.file-name');
    const photoPreview = document.getElementById('activityPhotoPreview');

    // ✅ Open Modal
    addActivityBtn.addEventListener('click', () => {
        addActivityModal.classList.add('show');
    });

    // ✅ Close Modal & Reset
    function closeModal() {
        addActivityModal.classList.remove('show');
        activityForm.reset();
        fileNameDisplay.textContent = 'No file chosen';
        photoPreview.innerHTML = '';
    }

    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // ✅ Handle File Input Change
    photoInput.addEventListener('change', () => {
        const file = photoInput.files[0];
        if (file) {
            fileNameDisplay.textContent = file.name;
            const reader = new FileReader();
            reader.onload = (e) => {
                photoPreview.innerHTML = `<img src="${e.target.result}" style="max-width: 100%; border-radius: 8px;" />`;
            };
            reader.readAsDataURL(file);
        } else {
            fileNameDisplay.textContent = 'No file chosen';
            photoPreview.innerHTML = '';
        }
    });

    // ✅ Handle Form Submit
    activityForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = document.getElementById('activityTitle').value.trim();
        const date = document.getElementById('activityDate').value;
        const description = document.getElementById('activityDescription').value.trim();
        const photoFile = photoInput.files[0];

        if (!title || !date || !description || !photoFile) {
            alert("Please fill all fields including photo");
            return;
        }

        try {
            // 🔄 Upload image to Cloudinary
            const formData = new FormData();
            formData.append('file', photoFile);
            formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);

            const cloudRes = await fetch(CLOUDINARY_URL, {
                method: 'POST',
                body: formData
            });

            const cloudData = await cloudRes.json();
            const imageUrl = cloudData.secure_url;

            // ✅ Send activity data to JSON Server
            const newActivity = {
                title,
                date,
                description,
                photo: imageUrl
            };

            const res = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newActivity)
            });

            if (!res.ok) throw new Error("Failed to save activity");

            alert("Activity added successfully!");
            closeModal();
            // Optionally call: loadActivities(); if you’re rendering activities dynamically
        } catch (err) {
            console.error(err);
            alert("Something went wrong. Please try again.");
        }
    });
});


const activitiesGrid = document.querySelector('.activities-grid');

// Fetch and display activities
async function fetchActivities() {
    try {
        const response = await fetch('http://localhost:3000/activities');
        const activities = await response.json();

        // Clear existing cards
        activitiesGrid.innerHTML = '';

        activities.forEach(activity => {
            const card = document.createElement('div');
            card.classList.add('team-card'); // reuse same style as team members

            card.innerHTML = `
        <div class="team-member">
          <img src="${activity.photo}" class="activity-photo" alt="${activity.title}" />
        </div>
        <div class="team-details">
          <h3>${activity.title}</h3>
          <p><strong>Date:</strong> ${activity.date}</p>
          <p>${activity.description}</p>
       
         <div class="member-actions">
            <button class="edit-member" data-id="${activity.id}"><i class="fas fa-edit"></i> Edit</button>
            <button class="delete-member" data-id="${activity.id}"><i class="fas fa-trash"></i> Delete</button>
         </div>
        </div>
      `;

            activitiesGrid.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching activities:', error);
    }

    // Select modal and form elements
    const editActivityModal = document.getElementById('editActivityModal');
    const editActivityForm = document.getElementById('editActivityForm');

    const editTitle = document.getElementById('editActivityTitle');
    const editDate = document.getElementById('editActivityDate');
    const editDescription = document.getElementById('editActivityDescription');
    const editPhoto = document.getElementById('editActivityPhoto');
    const editPhotoPreview = document.getElementById('editActivityPhotoPreview');
    const editPhotoFileName = document.getElementById('editPhotoFileName');

    // Variable to store the current activity ID being edited
    let currentEditingActivityId = null;

    // Open and fill modal on Edit button click
    document.addEventListener('click', async (e) => {
        if (e.target.closest('.edit-member')) {
            const activityId = e.target.closest('.edit-member').dataset.id;

            try {
                const response = await fetch(`http://localhost:3000/activities/${activityId}`);
                const activity = await response.json();

                // Store ID for submission
                currentEditingActivityId = activity.id;

                // Pre-fill values
                editTitle.value = activity.title;
                editDate.value = activity.date;
                editDescription.value = activity.description;
                editPhotoFileName.textContent = "No file chosen"; // default
                editPhoto.value = ''; // reset file input

                // Show existing image in preview
                editPhotoPreview.innerHTML = `<img src="${activity.photo}" class="photo-thumb" alt="Current Photo" />`;

                // Show modal
                editActivityModal.classList.add('show');

            } catch (error) {
                console.error("Error fetching activity details:", error);
            }
        }
    });

    const closeEditModalBtn = document.getElementById('closeEditModal');
    const cancelEditBtn = document.getElementById('cancelEditBtn');

    closeEditModalBtn.addEventListener('click', () => {
        editActivityModal.classList.remove('show');
    });

    cancelEditBtn.addEventListener('click', () => {
        editActivityModal.classList.remove('show');
    });


    editActivityForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const updatedTitle = editTitle.value.trim();
        const updatedDate = editDate.value;
        const updatedDescription = editDescription.value.trim();
        const newPhotoFile = editPhoto.files[0];

        if (!updatedTitle || !updatedDate || !updatedDescription) {
            alert("Please fill in all fields");
            return;
        }

        try {
            let updatedPhotoURL = null;

            if (newPhotoFile) {
                // Upload new image to Cloudinary
                const formData = new FormData();
                formData.append('file', newPhotoFile);
                formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);

                const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`, {
                    method: 'POST',
                    body: formData
                });

                const cloudData = await cloudRes.json();
                updatedPhotoURL = cloudData.secure_url;
            }

            const updatedActivity = {
                title: updatedTitle,
                date: updatedDate,
                description: updatedDescription,
            };

            if (updatedPhotoURL) {
                updatedActivity.photo = updatedPhotoURL;
            }

            const res = await fetch(`http://localhost:3000/activities/${currentEditingActivityId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedActivity)
            });

            if (!res.ok) throw new Error("Failed to update activity");

            alert("Activity updated successfully!");
            editActivityModal.classList.remove('show');
            fetchActivities(); // reload activities
        } catch (error) {
            console.error("Update error:", error);
            alert("Something went wrong while updating the activity.");
        }
    });


}
activitiesGrid.addEventListener('click', async (e) => {
    if (e.target.closest('.delete-member')) {
        const activityId = e.target.closest('.delete-member').dataset.id;

        const confirmDelete = confirm("Are you sure you want to delete this activity?");
        if (!confirmDelete) return;

        try {
            const res = await fetch(`http://localhost:3000/activities/${activityId}`, {
                method: 'DELETE'
            });

            if (!res.ok) throw new Error("Failed to delete activity");

            alert('Activity deleted successfully!');
            fetchActivities();
        } catch (error) {
            console.error(error);
            alert('Error deleting activity.');
        }
    }
});

// ✅ Handle Edit Form Submission



fetchActivities();

