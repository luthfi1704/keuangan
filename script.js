// Menunggu semua elemen HTML dimuat sebelum menjalankan skrip
document.addEventListener('DOMContentLoaded', () => {
    
    // --- Seleksi Elemen DOM ---
    const balanceEl = document.getElementById('balance');
    const form = document.getElementById('transaction-form');
    const deskripsiInput = document.getElementById('deskripsi');
    const jumlahInput = document.getElementById('jumlah');
    const tipeInput = document.getElementById('tipe');
    const dompetInput = document.getElementById('dompet');
    const kategoriInput = document.getElementById('kategori');
    const transactionListEl = document.getElementById('transaction-list');
    const themeToggleBtn = document.getElementById('theme-toggle');

    // --- Fungsionalitas Night Mode ---
    
    // Cek tema dari localStorage saat pertama kali buka
    let isDarkMode = localStorage.getItem('isDarkMode') === 'true';
    applyTheme(); // Terapkan tema yang tersimpan

    function applyTheme() {
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
            themeToggleBtn.textContent = '☀️'; // Ikon matahari
        } else {
            document.body.classList.remove('dark-mode');
            themeToggleBtn.textContent = '🌙'; // Ikon bulan
        }
    }

    // Event listener untuk tombol ganti tema
    themeToggleBtn.addEventListener('click', () => {
        isDarkMode = !isDarkMode; // Balikkan status
        localStorage.setItem('isDarkMode', isDarkMode); // Simpan ke localStorage
        applyTheme(); // Terapkan tema baru
    });


    // --- Fungsionalitas Catatan Keuangan ---

    // Ambil data dari localStorage atau gunakan array kosong jika tidak ada
    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

    // Fungsi untuk format mata uang Rupiah
    function formatIDR(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    }

    // Fungsi untuk simpan data ke localStorage
    function saveToLocalStorage() {
        localStorage.setItem('transactions', JSON.stringify(transactions));
    }

    // Fungsi untuk update total saldo
    function updateBalance() {
        // Hitung total saldo dari semua transaksi
        const total = transactions.reduce((acc, transaction) => {
            return transaction.tipe === 'pemasukan' 
                ? acc + transaction.jumlah 
                : acc - transaction.jumlah;
        }, 0); // Mulai dari 0

        balanceEl.textContent = formatIDR(total);
    }

    // Fungsi untuk menampilkan satu transaksi ke daftar riwayat (DOM)
    function addTransactionToDOM(transaction) {
        const item = document.createElement('li');
        item.classList.add('transaction-item');

        const amount = transaction.jumlah;
        const sign = transaction.tipe === 'pemasukan' ? '+' : '-';
        // Tentukan kelas CSS (income/expense) berdasarkan tipe
        const amountTypeClass = (transaction.tipe === 'pemasukan') ? 'income' : 'expense';

        item.innerHTML = `
            <div class="info">
                <strong>${transaction.deskripsi}</strong>
                <small>${transaction.kategori} | ${transaction.dompet}</small>
            </div>
            <span class="amount ${amountTypeClass}">
                ${sign} ${formatIDR(amount)}
            </span>
        `;
        
        // Tambahkan ke daftar riwayat
        transactionListEl.appendChild(item);
    }

    // Fungsi untuk merender SEMUA transaksi dari awal
    function renderHistory() {
        transactionListEl.innerHTML = ''; // Kosongkan list
        transactions.forEach(addTransactionToDOM); // Isi ulang
    }

    // Fungsi untuk menambah transaksi baru (dari form)
    function addTransaction(e) {
        e.preventDefault(); // Mencegah form submit dan reload halaman

        // Validasi sederhana
        if (deskripsiInput.value.trim() === '' || jumlahInput.value.trim() === '') {
            alert('Harap isi deskripsi dan jumlah.');
            return;
        }

        // Buat objek transaksi baru
        const transaction = {
            id: Date.now(), // ID unik berdasarkan waktu
            deskripsi: deskripsiInput.value,
            jumlah: parseFloat(jumlahInput.value), // Ubah string ke angka
            tipe: tipeInput.value,
            dompet: dompetInput.value,
            kategori: kategoriInput.value
        };

        // Tambahkan ke array 'transactions'
        transactions.push(transaction);

        // Simpan ke localStorage
        saveToLocalStorage();

        // Update UI
        addTransactionToDOM(transaction); // Tambahkan yang baru ke list
        updateBalance(); // Hitung ulang saldo

        // Reset form
        form.reset();
    }

    // Fungsi Inisialisasi Aplikasi (dijalankan saat pertama kali)
    function init() {
        renderHistory(); // Tampilkan semua riwayat
        updateBalance(); // Tampilkan saldo awal
    }

    init(); // Jalankan aplikasi

    // Event Listener untuk form submit
    form.addEventListener('submit', addTransaction);

});