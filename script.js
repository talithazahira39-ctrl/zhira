script.js
/* --- 1. DATA STRUKTUR (INITIAL DATA LEVEL 2) --- */
let familyData = {
    id: 1,
    name: "Nabi Muhammad SAW",
    role: "Utama",
    children: [
        {
            id: 2,
            name: "Abdullah",
            role: "Ayah",
            children: [
                { id: 5, name: "Abdul Muttalib", role: "Kakek (Ayah)", children: [] },
                { id: 8, name: "Fatimah binti Amr", role: "Nenek (Ibu)", children: [] }
            ]
        },
        {
            id: 3,
            name: "Aminah binti Wahb",
            role: "Ibu",
            children: [
                { id: 4, name: "Wahb", role: "Kakek (Ayah Ibu)", children: [] },
                { id: 6, name: "Barrah", role: "Nenek (Ibu Ibu)", children: [] }
            ]
        }
    ]
};

/* --- 2. LOGIKA RENDER TREE --- */
function renderTreeHTML(node) {
    if (!node) return "";

    let html = `<li>`;
    html += `<div class="tree-node">
                <strong>${node.name}</strong>
                <span class="role">${node.role}</span>
             </div>`;

    if (node.children && node.children.length > 0) {
        html += `<ul>`;
        node.children.forEach(child => {
            html += renderTreeHTML(child);
        });
        html += `</ul>`;
    }

    html += `</li>`;
    return html;
}

function updateVisual() {
    const treeContainer = document.getElementById("treeOutput");
    treeContainer.innerHTML = `<ul>${renderTreeHTML(familyData)}</ul>`;
}

/* --- 3. LOGIKA FORM INPUT --- */
function populateParentSelect() {
    const select = document.getElementById("parentSelect");
    select.innerHTML = '<option value="">-- Pilih Orang Tua --</option>';
    
    function addOptions(node) {
        const option = document.createElement("option");
        option.value = node.id;
        option.textContent = `${node.name} (${node.role})`;
        select.appendChild(option);

        if (node.children) {
            node.children.forEach(child => addOptions(child));
        }
    }
    
    addOptions(familyData);
}

document.getElementById("familyForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const role = document.getElementById("role").value;
    const parentId = parseInt(document.getElementById("parentSelect").value);

    if (!parentId) {
        showToast("Harap pilih orang tua!", "error");
        return;
    }

    function addChild(node) {
        if (node.id === parentId) {
            const newId = Date.now();
            node.children.push({
                id: newId,
                name: name,
                role: role,
                children: []
            });
            return true;
        }
        if (node.children) {
            for (let child of node.children) {
                if (addChild(child)) return true;
            }
        }
        return false;
    }

    const success = addChild(familyData);

    if (success) {
        showToast(`Berhasil menambahkan ${name}!`);
        updateVisual();
        populateParentSelect();
        document.getElementById("familyForm").reset();
    } else {
        showToast("Gagal menambahkan node.", "error");
    }
});

/* --- 4. NAVIGASI HALAMAN --- */
function showPage(pageId) {
    const sections = document.querySelectorAll("main section");
    sections.forEach((section) => section.classList.remove("active"));

    const buttons = document.querySelectorAll("nav button");
    buttons.forEach((btn) => btn.classList.remove("active"));

    const targetSection = document.getElementById(pageId);
    if (targetSection) targetSection.classList.add("active");

    const activeBtn = document.getElementById(`btn-${pageId}`);
    if (activeBtn) activeBtn.classList.add("active");
}

/* --- 5. UTILITIES (TOAST) --- */
function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = "toast";
    
    if(type === 'error') {
        toast.style.borderLeftColor = '#ff6b6b';
    }
    
    toast.innerText = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

/* --- 6. DELETE NODE FUNCTIONALITY --- */
function deleteNode(nodeId) {
    function removeNode(node) {
        if (node.children) {
            const index = node.children.findIndex(child => child.id === nodeId);
            if (index !== -1) {
                const removedNode = node.children.splice(index, 1)[0];
                showToast(`Berhasil menghapus ${removedNode.name}!`);
                return true;
            }
            
            for (let child of node.children) {
                if (removeNode(child)) return true;
            }
        }
        return false;
    }

    if (nodeId === familyData.id) {
        showToast("Tidak bisa menghapus root node!", "error");
        return false;
    }

    const success = removeNode(familyData);
    if (success) {
        updateVisual();
        populateParentSelect();
    } else {
        showToast("Node tidak ditemukan!", "error");
    }
}

/* --- 7. EDIT NODE FUNCTIONALITY --- */
function editNode(nodeId) {
    function findNode(node, targetId) {
        if (node.id === targetId) return node;
        if (node.children) {
            for (let child of node.children) {
                const found = findNode(child, targetId);
                if (found) return found;
            }
        }
        return null;
    }

    const node = findNode(familyData, nodeId);
    if (!node) {
        showToast("Node tidak ditemukan!", "error");
        return;
    }

    const newName = prompt("Masukkan nama baru:", node.name);
    if (newName === null || newName.trim() === "") return;

    const newRole = prompt("Masukkan peran baru:", node.role);
    if (newRole === null || newRole.trim() === "") return;

    node.name = newName.trim();
    node.role = newRole.trim();
    
    showToast(`Berhasil mengedit ${node.name}!`);
    updateVisual();
    populateParentSelect();
}

/* --- INIT --- */
window.onload = function() {
    updateVisual();
    populateParentSelect();
    
    // Menambahkan event listener untuk semua tombol nav
    document.querySelectorAll('nav button').forEach(button => {
        button.addEventListener('click', function() {
            const pageId = this.id.replace('btn-', '');
            showPage(pageId);
        });
    });
};