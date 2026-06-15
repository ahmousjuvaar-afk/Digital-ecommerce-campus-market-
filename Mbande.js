// ==========================================================================
// 1. UNGANISHA FIREBASE NA KUSOMA DATA LIVE MTANDAONI
// ==========================================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, push, set, remove } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyCYyf9bu5JDzL3hTewRqpkCi81178PaU8I",
    authDomain: "campus-market-1d303.firebaseapp.com",
    databaseURL: "https://campus-market-1d303-default-rtdb.firebaseio.com",
    projectId: "campus-market-1d303",
    storageBucket: "campus-market-1d303.firebasestorage.app",
    messagingSenderId: "340949499603",
    appId: "1:340949499603:web:d3f884b29be6f7b7e45e26",
    measurementId: "G-J3CY6YDHMXY"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

let products = [];

const CURRENT_USER = {
    id: "user_ahmous_123",
    name: "Ahmous Juvaar",
    email: "ahmous@campus.com",
    university: "water institute",
    whatsapp: "255712345678"
};

document.addEventListener("DOMContentLoaded", () => {
    // A. WASIFU WA MTUMIAJI
    const profileName = document.getElementById("profileName");
    const profileEmail = document.querySelector(".profile-email");
    const profileMeta = document.querySelector(".profile-meta");

    if (profileName) profileName.innerText = CURRENT_USER.name;
    if (profileEmail) profileEmail.innerText = CURRENT_USER.email;
    if (profileMeta) {
        profileMeta.innerHTML = `
            <span><i class="fas fa-graduation-cap"></i> ${CURRENT_USER.university.toUpperCase()}</span>
            <span><i class="fab fa-whatsapp"></i> +${CURRENT_USER.whatsapp}</span>
        `;
    }

    // B. KUUNGANISHA VIFUNGO KWA EVENT LISTENERS
    const openSellModalBtn = document.getElementById("openSellModalBtn") || document.querySelector(".sell-btn");
    if (openSellModalBtn) {
        openSellModalBtn.removeAttribute("onclick");
        openSellModalBtn.addEventListener("click", openModal);
    }

    const closeSellModalBtn = document.getElementById("closeSellModalBtn") || document.querySelector(".close-btn");
    if (closeSellModalBtn) {
        closeSellModalBtn.removeAttribute("onclick");
        closeSellModalBtn.addEventListener("click", closeModal);
    }

    const myAccountBtn = document.getElementById("myAccountBtn");
    if (myAccountBtn) {
        myAccountBtn.removeAttribute("onclick");
        myAccountBtn.addEventListener("click", showAccountDashboard);
    }

    const backToMarketBtn = document.getElementById("backToMarketBtn");
    if (backToMarketBtn) {
        backToMarketBtn.removeAttribute("onclick");
        backToMarketBtn.addEventListener("click", showMarketplace);
    }

    const addProductForm = document.getElementById("addProductForm") || document.querySelector("#modal form");
    if (addProductForm) {
        addProductForm.addEventListener("submit", (e) => {
            e.preventDefault();
            addProduct();
        });
    } else {
        const submitProductBtn = document.getElementById("submitProductBtn");
        if (submitProductBtn) {
            submitProductBtn.removeAttribute("onclick");
            submitProductBtn.addEventListener("click", addProduct);
        }
    }

    const closeImageViewerBtn = document.getElementById("closeImageViewerBtn") || document.querySelector(".close-viewer");
    if (closeImageViewerBtn) {
        closeImageViewerBtn.removeAttribute("onclick");
        closeImageViewerBtn.addEventListener("click", closeImageViewer);
    }

    // C. VICHUJIO VYA SOKO
    const sellerTypeSelect = document.getElementById('sellerTypeSelect');
    const categorySelect = document.getElementById('categorySelect');
    const universitySelect = document.getElementById('universitySelect');
    const searchInput = document.getElementById('search');

    if (sellerTypeSelect) sellerTypeSelect.addEventListener('change', filterProducts);
    if (categorySelect) categorySelect.addEventListener('change', filterProducts);
    if (universitySelect) universitySelect.addEventListener('change', filterProducts);
    if (searchInput) searchInput.addEventListener('input', filterProducts);

    // D. KUSIKILIZA FIREBASE LIVE
    const productsRef = ref(database, 'products');
    onValue(productsRef, (snapshot) => {
        const data = snapshot.val();
        products = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })).reverse() : [];
        
        const accountDashboard = document.getElementById('accountDashboardSection');
        if (accountDashboard && accountDashboard.style.display === 'flex') {
            renderMyProducts();
        } else {
            renderProducts(products);
        }
    });
});

/* ==========================================================================
   2. KAZI ZA MODAL (FUNGUA / FUNGA FOMU YA SELL)
   ========================================================================== */
function openModal() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.style.display = 'block';
        if(document.getElementById("seller")) document.getElementById("seller").value = CURRENT_USER.name;
        if(document.getElementById("whatsapp")) document.getElementById("whatsapp").value = CURRENT_USER.whatsapp;
        if(document.getElementById("university")) document.getElementById("university").value = CURRENT_USER.university;
    }
}

function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.style.display = 'none';
        clearForm();
    }
}

function clearForm() {
    if(document.getElementById('userType')) document.getElementById('userType').value = "";
    if(document.getElementById('name')) document.getElementById('name').value = "";
    if(document.getElementById('price')) document.getElementById('price').value = "";
    if(document.getElementById('category')) document.getElementById('category').value = "";
    if(document.getElementById('nearby-university')) document.getElementById('nearby-university').value = "";
    if(document.getElementById('image')) document.getElementById('image').value = "";
    if(document.getElementById('description')) document.getElementById('description').value = "";
}

/* ==========================================================================
   3. KUBADILISHA SKRINI (NAVIGATE)
   ========================================================================== */
function showAccountDashboard() {
    document.getElementById('marketplaceSection').style.display = 'none';
    document.getElementById('accountDashboardSection').style.display = 'flex';
    const searchBox = document.getElementById('headerSearchBox');
    if (searchBox) searchBox.style.display = 'none'; 
    renderMyProducts(); 
}

function showMarketplace() {
    document.getElementById('accountDashboardSection').style.display = 'none';
    document.getElementById('marketplaceSection').style.display = 'flex';
    const searchBox = document.getElementById('headerSearchBox');
    if (searchBox) searchBox.style.display = 'block'; 
    renderProducts(products); 
}

/* ==========================================================================
   4. KUONGEZA BIDHAA MPYA KWENYE FIREBASE
   ========================================================================== */
function addProduct() {
    const userType = document.getElementById('userType').value;
    const name = document.getElementById('name').value;
    const price = document.getElementById('price').value;
    const category = document.getElementById('category').value;
    const seller = document.getElementById('seller').value;
    const university = document.getElementById('university').value;
    const nearbyUniversity = document.getElementById('nearby-university').value;
    let whatsapp = document.getElementById('whatsapp').value;
    const description = document.getElementById('description').value;
    const imageInput = document.getElementById('image');

    if (!userType || !name || !price || !category || !seller || !university || !whatsapp) {
        alert("Tafadhali jaza maeneo yote muhimu ikiwemo kuchagua aina ya muuzaji!");
        return;
    }

    if (whatsapp.startsWith('0')) {
        whatsapp = '255' + whatsapp.substring(1);
    }

    const productData = {
        userId: CURRENT_USER.id,
        userType: userType,
        name: name,
        price: parseInt(price),
        category: category,
        seller: seller,
        university: university,
        nearbyUniversity: nearbyUniversity,
        whatsapp: whatsapp,
        description: description,
        image: "https://via.placeholder.com/230x180?text=No+Image"
    };

    const pushNewProduct = (finalData) => {
        const productsRef = ref(database, 'products');
        const newProductRef = push(productsRef);
        
        set(newProductRef, finalData)
            .then(() => {
                closeModal();
                showMarketplace();
            })
            .catch((error) => {
                alert("Imeshindwa kutuma bidhaa: " + error.message);
            });
    };

    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            productData.image = e.target.result;
            pushNewProduct(productData);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        pushNewProduct(productData);
    }
}

/* ==========================================================================
   5. RENDER PRODUCTS (Soko Kuu)
   ========================================================================== */
function renderProducts(productsToRender) {
    const productsContainer = document.getElementById('products');
    if(!productsContainer) return;
    productsContainer.innerHTML = ""; 

    if (productsToRender.length === 0) {
        productsContainer.innerHTML = "<p style='grid-column: 1/-1; text-align: center; color: #666; padding: 20px;'>Hakuna bidhaa zilizopatikana kwenye vigezo hivi.</p>";
        return;
    }

    productsToRender.forEach(product => {
        let badgeHTML = product.userType === "business" 
            ? `<span class="badge badge-business"><i class="fas fa-store"></i> Local Business</span>`
            : `<span class="badge badge-student"><i class="fas fa-graduation-cap"></i> Student Seller</span>`;

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            ${badgeHTML}
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <div class="card-body">
                <h3>${product.name}</h3>
                <p class="product-desc">${product.description || 'No description provided.'}</p>
                <div class="price">${product.price.toLocaleString()} TSH</div>
                <div class="seller">👤 Muuzaji: ${product.seller}</div>
                <div class="university-info">
                    🏫 Chuo: ${product.university.toUpperCase()}<br>
                    ${product.nearbyUniversity ? `📍 Karibu: ` + product.nearbyUniversity.toUpperCase() : ''}
                </div>
                <div class="card-buttons">
                    <button class="view-btn">
                        <i class="fas fa-eye"></i> View Product
                    </button>
                    <a href="https://wa.me/${product.whatsapp}?text=Habari%20${product.seller},%20nimeona%20bidhaa%20yako%20ya%20${product.name}%20kwenye%20Campus%20Market." 
                       target="_blank" class="whatsapp-btn">
                        <i class="fab fa-whatsapp"></i> Chat Seller
                    </a>
                </div>
            </div>
        `;

        const img = card.querySelector(".product-img");
        const viewBtn = card.querySelector(".view-btn");
        if(img) img.addEventListener("click", () => openImageViewer(product.image));
        if(viewBtn) viewBtn.addEventListener("click", () => openImageViewer(product.image));

        productsContainer.appendChild(card);
    });
}

/* ==========================================================================
   6. RENDER MY PRODUCTS (Akaunti Binafsi - REKEBISHO LIPO HAPA)
   ========================================================================== */
function renderMyProducts() {
    const myProductsContainer = document.getElementById('myProductsList');
    if(!myProductsContainer) return;
    myProductsContainer.innerHTML = "";

    const myListing = products.filter(p => p.userId === CURRENT_USER.id);

    if (myListing.length === 0) {
        myProductsContainer.innerHTML = "<p style='grid-column: 1/-1; text-align: center; color: #666; padding: 20px;'>Hujapost bidhaa yoyote bado.</p>";
        return;
    }

    myListing.forEach(product => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="card-body">
                <h3>${product.name}</h3>
                <div class="price">${product.price.toLocaleString()} TSH</div>
                <div class="university-info">🏫 Chuo: ${product.university.toUpperCase()}</div>
                <div class="card-buttons">
                    <button class="delete-btn">
                        <i class="fas fa-trash-alt"></i> Delete Listing
                    </button>
                </div>
            </div>
        `;

        // REKEBISHO: Tumia product.id badala ya productId ya zamani iliyokuwa inaleta error
        const deleteBtn = card.querySelector(".delete-btn");
        if(deleteBtn) {
            deleteBtn.addEventListener("click", () => {
                if (confirm("Je, una uhakika unataka kufuta bidhaa hii kutoka sokoni?")) {
                    const productRef = ref(database, `products/${product.id}`);
                    remove(productRef)
                        .catch((err) => alert("Imeshindwa kufuta: " + err.message));
                }
            });
        }

        myProductsContainer.appendChild(card);
    });
}

/* ==========================================================================
   7. INFRASTRUCTURE YA VICHUJIO (SIDEBAR & SEARCH FILTERS)
   ========================================================================== */
function filterProducts() {
    const sellerTypeFilter = document.getElementById('sellerTypeSelect').value;
    const categoryFilter = document.getElementById('categorySelect').value;
    const universityFilter = document.getElementById('universitySelect').value;
    const searchQuery = document.getElementById('search').value.toLowerCase();

    const filtered = products.filter(product => {
        const matchSellerType = (sellerTypeFilter === "all types") || (product.userType === sellerTypeFilter);
        const matchCategory = (categoryFilter === "all") || (product.category === categoryFilter);
        const matchUniversity = (universityFilter === "all university sellers") || 
                                (product.university === universityFilter) || 
                                (product.nearbyUniversity === universityFilter);
        const matchSearch = product.name.toLowerCase().includes(searchQuery) || 
                            product.seller.toLowerCase().includes(searchQuery) ||
                            (product.description && product.description.toLowerCase().includes(searchQuery));

        return matchSellerType && matchCategory && matchUniversity && matchSearch;
    });

    renderProducts(filtered);
}

/* ==========================================================================
   8. IMAGE VIEWER MODAL (KUANGALIA PICHA KWA UKUBWA)
   ========================================================================== */
function openImageViewer(imageSrc) {
    const viewer = document.getElementById('imageViewer');
    const fullImg = document.getElementById('fullProductImage');
    if(viewer && fullImg) {
        viewer.style.display = 'flex';
        fullImg.src = imageSrc;
    }
}

function closeImageViewer() {
    const viewer = document.getElementById('imageViewer');
    if(viewer) viewer.style.display = 'none';
}

window.addEventListener("click", (e) => {
    if (e.target === document.getElementById("modal")) closeModal();
});
