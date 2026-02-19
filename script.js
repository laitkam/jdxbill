let items = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Set current date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('orderDate').value = today;

    // Live sync sidebar to invoice
    const nameInput = document.getElementById('customerNameInput');
    const nameDisplay = document.getElementById('customerName');
    nameInput.addEventListener('input', () => nameDisplay.value = nameInput.value);

    const addrInput = document.getElementById('customerAddressInput');
    const addrDisplay = document.getElementById('customerAddress');
    addrInput.addEventListener('input', () => addrDisplay.value = addrInput.value);

    const phoneInput = document.getElementById('customerPhoneInput');
    const phoneDisplay = document.getElementById('customerPhone');
    phoneInput.addEventListener('input', () => phoneDisplay.value = phoneInput.value);
});

function addItem() {
    const description = document.getElementById("item").value.trim();
    const price = parseFloat(document.getElementById("price").value);
    const qty = parseInt(document.getElementById("qty").value);

    if (!description || isNaN(price) || isNaN(qty) || price <= 0 || qty <= 0) {
        showToast("Please fill all item fields with valid values", "error");
        return;
    }

    const item = {
        id: Date.now(),
        description,
        price,
        qty,
        total: price * qty
    };

    items.push(item);
    renderTable();
    updateTotals();

    // Clear inputs
    document.getElementById("item").value = "";
    document.getElementById("price").value = "";
    document.getElementById("qty").value = "";
    document.getElementById("item").focus();
}

function removeItem(id) {
    items = items.filter(item => item.id !== id);
    renderTable();
    updateTotals();
}

function renderTable() {
    const list = document.getElementById("itemsList");
    list.innerHTML = "";

    items.forEach((item, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.description}</td>
            <td class="text-right">₹${item.price.toFixed(2)}</td>
            <td class="text-center">${item.qty}</td>
            <td class="text-right">₹${item.total.toFixed(2)}</td>
            <td class="no-print" style="width: 40px; text-align: center;">
                <button onclick="removeItem(${item.id})" style="background:none; border:none; color:#ef4444; cursor:pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        list.appendChild(row);
    });
}

function updateTotals() {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const taxRate = parseFloat(document.getElementById("taxRate").value) || 0;
    const taxAmount = (subtotal * taxRate) / 100;
    const grandTotal = subtotal + taxAmount;

    document.getElementById("subtotalAmount").innerText = "₹" + subtotal.toFixed(2);
    document.getElementById("displayTaxRate").innerText = taxRate;
    document.getElementById("taxAmount").innerText = "₹" + taxAmount.toFixed(2);
    document.getElementById("grandTotalAmount").innerText = "₹" + grandTotal.toFixed(2);

    document.getElementById("amountWordsText").innerText = numberToWords(Math.round(grandTotal)) + " Rupees Only";
}

// Listen for tax rate changes
document.getElementById("taxRate").addEventListener('input', updateTotals);

function numberToWords(num) {
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    if ((num = num.toString()).length > 9) return 'overflow';
    let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return '';

    let str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';

    return str.trim() || 'Zero';
}

function showToast(message, type) {
    // Simple alert for now, but in a real app we'd use a nice notification
    alert(message);
}

function previewSignature() {
    const file = document.getElementById('sigUpload').files[0];
    const preview = document.getElementById('sigPreview');
    const container = document.getElementById('sigContainer');

    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
            container.classList.add('has-signature');
        }
        reader.readAsDataURL(file);
    }
}

const originalLogoSrc = "jdx logo.jpg";
// REPLACE THIS WITH YOUR GOOGLE APPS SCRIPT WEB APP URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxhyle-KuOwaSOcrfF0fYB-0rPZ7FxQpD7Djgat3Qo7oHDpngVBoSZ4VD6TBZS4W_bn/exec';

async function saveToGoogleSheets() {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('YOUR_APPS_SCRIPT_URL')) {
        console.warn("Google Script URL not configured.");
        return;
    }

    const orderNo = document.getElementById('orderNo').value;
    const orderDate = document.getElementById('orderDate').value;
    const customerName = document.getElementById('customerName').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const subtotal = document.getElementById('subtotalAmount').innerText;
    const grandTotal = document.getElementById('grandTotalAmount').innerText;

    const data = {
        orderNo,
        orderDate,
        customerName,
        customerPhone,
        subtotal,
        grandTotal,
        items: items.map(item => ({
            description: item.description,
            price: item.price,
            qty: item.qty,
            total: item.total
        }))
    };

    try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Apps Script requires no-cors for simple redirects
            cache: 'no-cache',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        showToast("Bill successfully saved to Google Sheets!", "success");
    } catch (error) {
        console.error("Save failed:", error);
        showToast("Error saving to Google Sheets. Check console for details.", "error");
    }
}

function printThermal() {
    const logoImg = document.querySelector('.invoice-logo');
    document.body.classList.add('thermal-mode');

    const triggerPrint = () => {
        setTimeout(() => {
            window.print();
        }, 100);
    };

    try {
        // Process logo to high-contrast B&W for thermal printer
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const tempImg = new Image();

        tempImg.crossOrigin = "anonymous"; // Helps with CORS if served over HTTP
        tempImg.onload = function () {
            try {
                canvas.width = tempImg.width;
                canvas.height = tempImg.height;
                ctx.drawImage(tempImg, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                for (let i = 0; i < data.length; i += 4) {
                    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                    const val = avg > 180 ? 255 : 0;
                    data[i] = data[i + 1] = data[i + 2] = val;
                }

                ctx.putImageData(imageData, 0, 0);
                logoImg.src = canvas.toDataURL();
                triggerPrint();
            } catch (e) {
                console.warn("Canvas processing failed, printing anyway.", e);
                triggerPrint();
            }
        };

        tempImg.onerror = function () {
            console.warn("Logo failed to load for B&W processing, printing anyway.");
            triggerPrint();
        }

        tempImg.src = logoImg.src;
    } catch (err) {
        console.error("Thermal prep failed:", err);
        triggerPrint();
    }
}

// Ensure style and logo are restored after printing and ask to save
window.addEventListener('afterprint', () => {
    document.body.classList.remove('thermal-mode');
    document.querySelector('.invoice-logo').src = originalLogoSrc;

    // Confirmation to save to Google Sheets
    setTimeout(() => {
        if (confirm("Bill printed! Would you like to save this data to Google Sheets?")) {
            saveToGoogleSheets();
        }
    }, 500);
});

// Render empty rows initially
renderTable();
