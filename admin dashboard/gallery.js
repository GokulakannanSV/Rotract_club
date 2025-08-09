// const cloudName = 'dq7bye7ve';
// const uploadPreset = 'Rotract_Club';
const galleryGrid = document.querySelector('.gallery-grid');
const addGalleryItemBtn = document.getElementById('addGalleryItemBtn');
const addGalleryModal = document.getElementById('addGalleryItemModal');
const editGalleryModal = document.getElementById('editGalleryItemModal');

// Utility
const openModal = (modal) => modal.classList.add('show');
const closeModal = (modal) => modal.classList.remove('show');

// Close modal buttons
document.querySelectorAll('.close-modal, .cancel-btn').forEach(btn =>
    btn.addEventListener('click', () => {
        closeModal(addGalleryModal);
        closeModal(editGalleryModal);
    })
);

// Open add modal
addGalleryItemBtn.addEventListener('click', () => openModal(addGalleryModal));

// Preview for Add Modal
document.getElementById('galleryItemPhoto').addEventListener('change', (e) => {
    const file = e.target.files[0];
    const preview = document.getElementById('galleryItemPhotoPreview');
    const fileName = e.target.nextElementSibling.nextElementSibling;
    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            preview.innerHTML = `<img src="${reader.result}" class="activity-photo" />`;
        };
        reader.readAsDataURL(file);
        fileName.textContent = file.name;
    } else {
        preview.innerHTML = '';
        fileName.textContent = 'No file chosen';
    }
});

// Preview for Edit Modal
document.getElementById('editGalleryItemPhoto').addEventListener('change', (e) => {
    const file = e.target.files[0];
    const preview = document.getElementById('editGalleryItemPhotoPreview');
    const fileName = e.target.nextElementSibling.nextElementSibling;
    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            preview.innerHTML = `<img src="${reader.result}" class="activity-photo" />`;
        };
        reader.readAsDataURL(file);
        fileName.textContent = file.name;
    } else {
        preview.innerHTML = '';
        fileName.textContent = 'No file chosen';
    }
});

// Fetch and display items
async function fetchGalleryItems() {
    const res = await fetch('http://localhost:3000/gallery');
    const items = await res.json();
    galleryGrid.innerHTML = '';

    items.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('team-card');
        card.innerHTML = `
      <div class="team-member">
        <img src="${item.photo}" class="activity-photo" alt="${item.title}" />
      </div>
      <div class="team-details">
        <h3>${item.title}</h3>
        <p><strong>Category:</strong> ${item.category}</p>
        <div class="member-actions">
          <button class="edit-member" data-id="${item.id}"><i class="fas fa-edit"></i> Edit</button>
          <button class="delete-member" data-id="${item.id}"><i class="fas fa-trash"></i> Delete</button>
        </div>
      </div>
    `;
        galleryGrid.appendChild(card);
    });
}

fetchGalleryItems();

// Handle add form
document.getElementById('galleryItemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('galleryItemTitle').value;
    const category = document.getElementById('galleryItemCategory').value;
    const file = document.getElementById('galleryItemPhoto').files[0];

    let photoUrl = '';
    if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        photoUrl = data.secure_url;
    }

    await fetch('http://localhost:3000/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, photo: photoUrl })
    });

    closeModal(addGalleryModal);
    e.target.reset();
    document.getElementById('galleryItemPhotoPreview').innerHTML = '';
    document.querySelector('#galleryItemPhoto + label + .file-name').textContent = 'No file chosen';
    fetchGalleryItems();
});

// Edit button click
galleryGrid.addEventListener('click', async (e) => {
    if (e.target.closest('.edit-member')) {
        const id = e.target.closest('.edit-member').dataset.id;
        const res = await fetch(`http://localhost:3000/gallery/${id}`);
        const item = await res.json();

        document.getElementById('editGalleryItemId').value = item.id;
        document.getElementById('editGalleryItemTitle').value = item.title;
        document.getElementById('editGalleryItemCategory').value = item.category;
        document.getElementById('editGalleryItemPhotoPreview').innerHTML = `<img src="${item.photo}" class="activity-photo" />`;
        document.querySelector('#editGalleryItemPhoto + label + .file-name').textContent = 'No file chosen';

        openModal(editGalleryModal);
    }
});

// Update logic
document.getElementById('editGalleryItemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('editGalleryItemId').value;
    const title = document.getElementById('editGalleryItemTitle').value;
    const category = document.getElementById('editGalleryItemCategory').value;
    const file = document.getElementById('editGalleryItemPhoto').files[0];

    let photoUrl = '';
    if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        photoUrl = data.secure_url;
    } else {
        const current = await fetch(`http://localhost:3000/gallery/${id}`);
        const currentData = await current.json();
        photoUrl = currentData.photo;
    }

    await fetch(`http://localhost:3000/gallery/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, photo: photoUrl })
    });

    closeModal(editGalleryModal);
    fetchGalleryItems();
});

// Delete
galleryGrid.addEventListener('click', async (e) => {
    if (e.target.closest('.delete-member')) {
        const id = e.target.closest('.delete-member').dataset.id;
        if (!confirm('Delete this gallery item?')) return;

        await fetch(`http://localhost:3000/gallery/${id}`, {
            method: 'DELETE'
        });

        fetchGalleryItems();
    }
});
