
document.addEventListener("DOMContentLoaded", () => {
    const countersUrl = "http://localhost:3000/counters/1";

    // Get references
    const membersEl = document.querySelector("[data-target='1254']");
    const projectsEl = document.querySelector("[data-target='42']");
    const yearsEl = document.querySelector("[data-target='8']");

    const membersInput = document.getElementById("membersCount");
    const projectsInput = document.getElementById("projectsCount");
    const yearsInput = document.getElementById("yearsCount");

    const counterForm = document.getElementById("counterForm");

    // Load existing counters from backend
    function loadCounters() {
        fetch(countersUrl)
            .then(res => res.json())
            .then(data => {
                membersEl.textContent = data.members;
                projectsEl.textContent = data.projects;
                yearsEl.textContent = data.years;

                membersInput.value = data.members;
                projectsInput.value = data.projects;
                yearsInput.value = data.years;
            });
    }

    // Handle form submission
    counterForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const updatedCounters = {
            id: 1,
            members: parseInt(membersInput.value),
            projects: parseInt(projectsInput.value),
            years: parseInt(yearsInput.value)
        };

        fetch(countersUrl, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedCounters)
        })
            .then(res => res.json())
            .then(() => {
                alert("Counters updated!");
                loadCounters(); // Refresh UI
            });
    });

    // Initial load
    loadCounters();
});


document.addEventListener("DOMContentLoaded", () => {
    const countersUrl = "http://localhost:3000/counters/1";

    const counterEls = document.querySelectorAll(".counter");

    // Function to animate counting
    function animateCounter(el, target) {
        const speed = 200; // lower is faster
        const increment = target / speed;
        let current = 0;

        const update = () => {
            current += increment;
            if (current >= target) {
                el.textContent = target;
            } else {
                el.textContent = Math.floor(current);
                requestAnimationFrame(update);
            }
        };

        update();
    }

    // Fetch counters from backend and update data-targets
    fetch(countersUrl)
        .then(res => res.json())
        .then(data => {
            // Set data-target dynamically based on fetched values
            counterEls.forEach(counter => {
                const label = counter.previousElementSibling.textContent.trim();

                let target = 0;
                if (label === "Members") target = data.members;
                else if (label === "Projects") target = data.projects;
                else if (label === "Years") target = data.years;

                counter.setAttribute("data-target", target);
                animateCounter(counter, target);
            });
        });
});




//modal opening and closing

document.addEventListener('DOMContentLoaded', function () {
    // Element references
    const addMemberBtn = document.getElementById('addMemberBtn');
    const addMemberModal = document.getElementById('addMemberModal');
    const closeModalBtn = document.querySelector('.close-modal');
    const cancelBtn = document.querySelector('.cancel-btn');
    const memberForm = document.getElementById('memberForm');
    const photoInput = document.getElementById('memberPhoto');
    const fileNameDisplay = document.querySelector('.file-name');

    // ✅ Open modal
    addMemberBtn.addEventListener('click', function () {
        addMemberModal.style.display = 'flex';      // Make modal visible
        setTimeout(() => {
            addMemberModal.classList.add('show');   // Trigger transition
        }, 10);
        memberForm.reset();
        fileNameDisplay.textContent = 'No file chosen';
    });

    // ✅ Close modal function
    function closeModal() {
        addMemberModal.classList.remove('show');
        setTimeout(() => {
            addMemberModal.style.display = 'none';
        }, 300); // match CSS transition duration
    }

    // ✅ Close via X
    closeModalBtn.addEventListener('click', closeModal);

    // ✅ Close via Cancel button
    cancelBtn.addEventListener('click', closeModal);

    // ✅ Close if click outside modal content
    window.addEventListener('click', function (event) {
        if (event.target === addMemberModal) {
            closeModal();
        }
    });

    // ✅ Display selected file name
    photoInput.addEventListener('change', function () {
        const fileName = this.files.length > 0 ? this.files[0].name : 'No file chosen';
        fileNameDisplay.textContent = fileName;
    });

    // Optional: prevent form default submission (for now)
    memberForm.addEventListener('submit', function (e) {
        e.preventDefault();
        alert('Form submitted (handle your logic here)');
    });

    console.log('Modal logic loaded!');
});


//upload an image to cloudinary

document.addEventListener("DOMContentLoaded", () => {
    // 🔧 Cloudinary config
    const cloudName = "dq7bye7ve"; // 🟢 replace with your cloud name
    const uploadPreset = "Rotract_Club"; // 🟢 replace with your upload preset name
    const cloudFolder = "TeamMembers"; // 🟢 optional folder name (can be empty if not needed)

    const memberForm = document.getElementById("memberForm");
    const memberPhotoInput = document.getElementById("memberPhoto");
    const fileNameSpan = document.querySelector(".file-name");
    const photoPreview = document.getElementById("photoPreview");

    let uploadedImageUrl = "";

    // ✅ 1. Show file name & image preview
    memberPhotoInput.addEventListener("change", () => {
        const file = memberPhotoInput.files[0];
        if (file) {
            fileNameSpan.textContent = file.name;

            const reader = new FileReader();
            reader.onload = function (e) {
                photoPreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="width: 100px; height: auto;">`;
            };
            reader.readAsDataURL(file);
        }
    });

    // ✅ 2. Handle form submit
    memberForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("memberName").value.trim();
        const position = document.getElementById("memberPosition").value;
        const photoFile = memberPhotoInput.files[0];

        if (!name || !position || !photoFile) {
            alert("Please fill in all fields and choose a photo.");
            return;
        }

        try {
            // ✅ 3. Upload image to Cloudinary
            const formData = new FormData();
            formData.append("file", photoFile);
            formData.append("upload_preset", uploadPreset);
            if (cloudFolder) {
                formData.append("folder", cloudFolder);
            }

            const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: "POST",
                body: formData
            });

            const uploadData = await uploadRes.json();
            uploadedImageUrl = uploadData.secure_url;

            // ✅ 4. Send to your JSON Server
            const memberData = {
                name,
                position,
                imageUrl: uploadedImageUrl
            };

            await fetch("http://localhost:3000/members", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(memberData)
            });

            alert("Team member added successfully!");

            // Optional: Reset the form
            memberForm.reset();
            fileNameSpan.textContent = "No file chosen";
            photoPreview.innerHTML = "";

        } catch (error) {
            console.error("Upload error:", error);
            alert("Something went wrong. Please try again.");
        }
    });

    // ✅ Optional: Close modal (if you use a close button)
    document.querySelector(".cancel-btn").addEventListener("click", () => {
        memberForm.reset();
        fileNameSpan.textContent = "No file chosen";
        photoPreview.innerHTML = "";
    });
});





// Cloudinary config (replace these)
const cloudName = "dq7bye7ve"; // <-- your Cloudinary cloud name
const uploadPreset = "Rotract_Club"; // <-- your unsigned upload preset

// Selectors
const teamGrid = document.querySelector('.team-grid');
const editModal = document.getElementById('editMemberModal');
const editCloseModal = document.getElementById('editCloseModal');
const editCancelBtn = document.getElementById('editCancelBtn');
const editForm = document.getElementById('editMemberForm');
const editNameInput = document.getElementById('editMemberName');
const editPositionSelect = document.getElementById('editMemberPosition');
const editPhotoInput = document.getElementById('editMemberPhoto');
const editPhotoPreview = document.getElementById('editPhotoPreview');
const editFileName = document.getElementById('editFileName');
const editMemberId = document.getElementById('editMemberId');

let currentEditMemberId = null;

// Fetch and render members
async function renderTeamMembers() {
    try {
        const response = await fetch('http://localhost:3000/members');
        if (!response.ok) throw new Error('Failed to fetch team members');

        const members = await response.json();
        teamGrid.innerHTML = '';

        members.forEach(member => {
            const memberElement = document.createElement('div');
            memberElement.className = 'team-member';
            memberElement.innerHTML = `
                <img src="${member.imageUrl}" alt="${member.name}" class="member-photo">
                <div class="member-info">
                    <h4 class="member-name">${member.name}</h4>
                    <p class="member-position">${member.position}</p>
                    <div class="member-actions">
                        <button class="edit-member" data-id="${member.id}"><i class="fas fa-edit"></i> Edit</button>
                        <button class="delete-member" data-id="${member.id}"><i class="fas fa-trash"></i> Delete</button>
                    </div>
                </div>
            `;
            teamGrid.appendChild(memberElement);
        });
    } catch (error) {
        console.error('Failed to load team members.', error);
    }
}

// DOM ready
document.addEventListener('DOMContentLoaded', () => {
    renderTeamMembers();

    // Open edit modal
    teamGrid.addEventListener('click', (e) => {
        if (e.target.closest('.edit-member')) {
            const memberId = e.target.closest('.edit-member').dataset.id;

            fetch(`http://localhost:3000/members/${memberId}`)
                .then(res => res.json())
                .then(member => {
                    currentEditMemberId = member.id;
                    editMemberId.value = member.id;
                    editNameInput.value = member.name;
                    editPositionSelect.value = member.position;
                    editPhotoPreview.innerHTML = `<img src="${member.imageUrl}" alt="Preview" class="preview-image">`;
                    editFileName.textContent = "No file chosen";

                    editModal.classList.add('show');
                })
                .catch(err => {
                    console.error('Failed to fetch member for editing:', err);
                });
        }
    });

    // Close modal
    function closeEditModal() {
        editModal.classList.remove('show');
        editForm.reset();
        editPhotoPreview.innerHTML = '';
        editFileName.textContent = 'No file chosen';
    }

    editCloseModal.addEventListener('click', closeEditModal);
    editCancelBtn.addEventListener('click', closeEditModal);

    // Preview selected photo
    editPhotoInput.addEventListener('change', () => {
        const file = editPhotoInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                editPhotoPreview.innerHTML = `<img src="${reader.result}" alt="Preview" class="preview-image">`;
                editFileName.textContent = file.name;
            };
            reader.readAsDataURL(file);
        } else {
            editPhotoPreview.innerHTML = '';
            editFileName.textContent = 'No file chosen';
        }
    });

    // Submit edit form
    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const updatedName = editNameInput.value.trim();
        const updatedPosition = editPositionSelect.value;
        const updatedPhotoFile = editPhotoInput.files[0];
        let updatedImageUrl = editPhotoPreview.querySelector('img')?.src || '';

        try {
            // Upload to Cloudinary if a new photo is selected
            if (updatedPhotoFile) {
                const formData = new FormData();
                formData.append('file', updatedPhotoFile);
                formData.append('upload_preset', uploadPreset);

                const cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                    method: 'POST',
                    body: formData
                });

                if (!cloudinaryRes.ok) throw new Error('Failed to upload image to Cloudinary');

                const cloudinaryData = await cloudinaryRes.json();
                updatedImageUrl = cloudinaryData.secure_url;
            }

            const updatedMember = {
                name: updatedName,
                position: updatedPosition,
                imageUrl: updatedImageUrl
            };

            const res = await fetch(`http://localhost:3000/members/${currentEditMemberId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedMember)
            });

            if (!res.ok) throw new Error("Failed to update member");

            alert('Member updated successfully!');
            closeEditModal();
            renderTeamMembers();
        } catch (error) {
            console.error(error);
            alert('Error updating member.');
        }
    });
});


//delete member functionality

// Delete member
teamGrid.addEventListener('click', async (e) => {
    if (e.target.closest('.delete-member')) {
        const memberId = e.target.closest('.delete-member').dataset.id;

        const confirmDelete = confirm("Are you sure you want to delete this member?");
        if (!confirmDelete) return;
 
        try {
            const res = await fetch(`http://localhost:3000/members/${memberId}`, {
                method: 'DELETE'
            });

            if (!res.ok) throw new Error("Failed to delete member");

            alert('Member deleted successfully!');
            renderTeamMembers();
        } catch (error) {
            console.error(error);
            alert('Error deleting member.');
        }
    }
});
