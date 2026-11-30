
// SMART BARANGAY - LANDING PAGE JAVASCRIPT

const landingFilipinoTranslations = {
    'Barangay Services': 'Serbisyo ng Barangay',
    'Barangay Services - Request Documents & Track Transactions': 'Mga Serbisyo ng Barangay - Humiling ng mga Dokumento at Subaybayan ang mga Transaksyon',
    'Select language': 'Pumili ng Wika',
    'Barangay Logo': 'Logo ng Barangay',
    'Barangay Hall': 'Bulwagan ng Barangay',
    'Profile Picture': 'Larawan sa Profile',
    'Request Document': 'Humiling ng Dokumento',
    'Track Request': 'Subaybayan ang Kahilingan',
    'Home': 'Tahanan',
    'Services': 'Serbisyo',
    'How It Works': 'Paano Gumagana',
    'Announcements': 'Anunsyo',
    'About': 'Tungkol',
    'Contact': 'Ugnayan',
    'Login': 'Mag-log in',
    'Register': 'Magparehistro',
    'Logout': 'Mag-log out',
    'Click to view and edit your profile': 'I-click upang tingnan at i-edit ang iyong profile',
    'Barangay Services, Now Made Easier': 'Mas Pinadali na ang mga Serbisyo ng Barangay',
    'Request documents, track your transactions, and stay connected with your barangay — anytime, anywhere.': 'Humiling ng mga dokumento, subaybayan ang iyong mga transaksyon, at manatiling konektado sa barangay — anumang oras, saanman.',
    'Request a Service': 'Humiling ng Serbisyo',
    'Track My Request': 'Subaybayan ang Aking Kahilingan',
    'Our Services': 'Aming mga Serbisyo',
    'Request a Document': 'Humiling ng Dokumento',
    'Request barangay certificates, clearances, and other official documents online.': 'Humiling online ng mga sertipiko, clearance, at iba pang opisyal na dokumento ng barangay.',
    'Request Now →': 'Humiling Ngayon →',
    'Track Your Request': 'Subaybayan ang Iyong Kahilingan',
    'Monitor the status of your document requests in real-time.': 'Subaybayan ang katayuan ng iyong mga kahilingan sa dokumento nang real-time.',
    'Track Now →': 'Subaybayan Ngayon →',
    'Contact Us': 'Makipag-ugnayan sa Amin',
    'Have a concern? We want to hear about it. Contact us to make things right.': 'May alalahanin ka ba? Nais naming malaman ito. Makipag-ugnayan sa amin upang matulungan ka.',
    'Contact Now →': 'Makipag-ugnayan Ngayon →',
    'Barangay Announcements': 'Mga Anunsyo ng Barangay',
    'Stay updated with the latest news and announcements from your barangay.': 'Manatiling updated sa pinakabagong balita at mga anunsyo mula sa iyong barangay.',
    'View Updates →': 'Tingnan ang mga Update →',
    'Create an Account': 'Gumawa ng Account',
    'Sign up with your email and basic information to get started.': 'Mag-sign up gamit ang iyong email at pangunahing impormasyon upang makapagsimula.',
    'Select a Service': 'Pumili ng Serbisyo',
    'Choose the service you need from our available options.': 'Piliin ang serbisyong kailangan mo mula sa mga available na opsyon.',
    'Submit Your Request': 'Isumite ang Iyong Kahilingan',
    'Fill out the form with required information and submit.': 'Punan ang form ng kinakailangang impormasyon at isumite ito.',
    'Track & Receive': 'Subaybayan at Kunin',
    'Monitor your request and collect your documents when ready.': 'Subaybayan ang iyong kahilingan at kunin ang mga dokumento kapag handa na.',
    'Latest Announcements': 'Pinakabagong mga Anunsyo',
    'Loading latest updates...': 'Naglo-load ng mga pinakabagong update...',
    'Checking for recent announcements': 'Sinusuri ang mga bagong anunsyo',
    'Please wait while the newest barangay notices are loaded.': 'Maghintay habang nilo-load ang mga pinakabagong paunawa ng barangay.',
    'About Our Barangay': 'Tungkol sa Aming Barangay',
    'Welcome to our Barangay Services portal. We are committed to providing efficient and accessible services to all residents.': 'Maligayang pagdating sa portal ng mga Serbisyo ng Barangay. Nagsusumikap kaming magbigay ng mahusay at madaling ma-access na serbisyo sa lahat ng residente.',
    'Our mission is to streamline administrative processes and make it easier for you to access barangay services online.': 'Layunin naming pasimplehin ang mga prosesong administratibo at gawing mas madali para sa iyo ang pag-access sa mga serbisyo ng barangay online.',
    'Quick Facts': 'Mabilisang Impormasyon',
    '📍 Location: San Rafael I, San Jose del Monte, Bulacan': '📍 Lokasyon: San Rafael I, San Jose del Monte, Bulacan',
    '📞 Contact: 0976 222 5439': '📞 Telepono: 0976 222 5439',
    '📧 Email: barangaysr.1@gmail.com': '📧 Email: barangaysr.1@gmail.com',
    '📍 Address': '📍 Address',
    'Barangay Hall, San Rafael I, San Jose del Monte, Bulacan': 'Bulwagan ng Barangay, San Rafael I, San Jose del Monte, Bulacan',
    '📞 Phone': '📞 Telepono',
    '📧 Email': '📧 Email',
    '🕐 Office Hours': '🕐 Oras ng Opisina',
    'Monday - Friday: 8:00 AM - 5:00 PM': 'Lunes - Biyernes: 8:00 AM - 5:00 PM',
    'All rights reserved.': 'Nakalaan ang lahat ng karapatan.',
    '© 2026 Barangay Services. All rights reserved.': '© 2026 Serbisyo ng Barangay. Nakalaan ang lahat ng karapatan.',
    'Login to Your Account': 'Mag-log in sa Iyong Account',
    'Email Address': 'Email Address',
    'Password': 'Password',
    'Forgot Password?': 'Nakalimutan ang Password?',
    'Login to Proceed': 'Mag-log in upang Magpatuloy',
    'Cancel': 'Kanselahin',
    "Don't have an account?": 'Wala ka pang account?',
    'Register here': 'Magparehistro dito',
    '🔑 Reset Your Password': '🔑 I-reset ang Iyong Password',
    'Enter your registered email address to receive a 6-digit password reset verification code.': 'Ilagay ang iyong rehistradong email address upang makatanggap ng 6-na-digit na verification code para i-reset ang password.',
    'Registered Email Address *': 'Rehistradong Email Address *',
    'Send Reset Verification Code 📧': 'Ipadala ang Reset Verification Code 📧',
    '6-Digit Verification Code *': '6-na-Digit na Verification Code *',
    'New Password *': 'Bagong Password *',
    'Minimum 8 characters': 'Hindi bababa sa 8 character',
    'Re-enter new password': 'Ilagay muli ang bagong password',
    'Confirm New Password *': 'Kumpirmahin ang Bagong Password *',
    'Confirm & Reset Password 🔒': 'Kumpirmahin at I-reset ang Password 🔒',
    'Remembered your password?': 'Naaalala mo na ang iyong password?',
    'Back to Login': 'Bumalik sa Pag-log in',
    'Create a New Account': 'Gumawa ng Bagong Account',
    'First Name': 'Pangalan',
    'Last Name': 'Apelyido',
    'Confirm Password': 'Kumpirmahin ang Password',
    'Already have an account?': 'May account ka na ba?',
    'Login here': 'Mag-log in dito',
    'Notice': 'Paunawa',
    'OK': 'Sige',
    'User Profile': 'Profile ng User',
    'Change Photo': 'Palitan ang Larawan',
    'Remove Photo': 'Alisin ang Larawan',
    'JPG, PNG, or WEBP (Max 5MB)': 'JPG, PNG, o WEBP (Hanggang 5MB)',
    'Personal Information': 'Personal na Impormasyon',
    'Middle Name': 'Gitnang Pangalan',
    'Suffix': 'Suffix',
    'Birthdate': 'Petsa ng Kapanganakan',
    'Gender': 'Kasarian',
    'Select Gender...': 'Pumili ng Kasarian...',
    'Male': 'Lalaki',
    'Female': 'Babae',
    'Other': 'Iba pa',
    'Civil Status': 'Katayuang Sibil',
    'Select Status...': 'Pumili ng Katayuan...',
    'Single': 'Walang Asawa',
    'Married': 'Kasal',
    'Widowed': 'Balo',
    'Divorced': 'Diborsyado',
    'Nationality': 'Nasyonalidad',
    'Change Password': 'Palitan ang Password',
    'Leave these fields blank to keep your current password.': 'Iwanang blangko ang mga field na ito upang mapanatili ang kasalukuyang password.',
    'Current Password': 'Kasalukuyang Password',
    'Contact & Address': 'Kontak at Address',
    'Email cannot be modified directly': 'Hindi direktang mababago ang email',
    'Mobile Phone *': 'Numero ng Mobile *',
    'Street Address': 'Address ng Kalye',
    'House number, building, street': 'Numero ng bahay, gusali, kalye',
    'Barangay': 'Barangay',
    'City / Municipality': 'Lungsod / Munisipalidad',
    'Province': 'Probinsya',
    'ZIP Code': 'ZIP Code',
    'Resident Identification': 'Pagkakakilanlan ng Residente',
    'Valid ID Type': 'Uri ng Valid ID',
    'Select ID...': 'Pumili ng ID...',
    'National ID': 'Pambansang ID',
    'Passport': 'Pasaporte',
    "Driver's License": 'Lisensya sa Pagmamaneho',
    "Voter's ID": 'Voter’s ID',
    'TIN Card': 'TIN Card',
    'SSS ID': 'SSS ID',
    'ID Number': 'Numero ng ID',
    'Enter ID number': 'Ilagay ang numero ng ID',
    'Employment Status *': 'Katayuan sa Trabaho *',
    'Select...': 'Pumili...',
    'Unemployed': 'Walang Trabaho',
    'Student': 'Estudyante',
    'Employed': 'May Trabaho',
    'Occupation *': 'Trabaho *',
    'e.g. Employee, Self-Employed': 'hal. Empleyado, Sariling Negosyo',
    'Save Changes': 'I-save ang mga Pagbabago',
    'Saving...': 'Sine-save...',
    'No updates yet': 'Wala pang update',
    'No recent announcements': 'Walang bagong anunsyo',
    'There are currently no barangay announcements to display.': 'Walang anunsyo ng barangay na maipapakita sa ngayon.',
    'Unable to load': 'Hindi ma-load',
    'Announcements currently unavailable': 'Hindi available ang mga anunsyo sa ngayon',
    'Please refresh the page or try again later.': 'I-refresh ang pahina o subukang muli mamaya.',
    'Recently': 'Kamakailan',
    'Login Required': 'Kinakailangan ang Pag-log in',
    'Connection Error': 'Error sa Koneksyon',
    'Unable to check your login status. Please try again.': 'Hindi masuri ang iyong katayuan sa pag-log in. Subukang muli.',
    'Please enter email and password.': 'Ilagay ang email at password.',
    'Login Successful!': 'Matagumpay ang Pag-log in!',
    'Redirecting...': 'Ire-redirect...',
    'All fields are required!': 'Kinakailangan ang lahat ng field!',
    'Passwords do not match!': 'Hindi magkatugma ang mga password!',
    'Password must be at least 6 characters!': 'Dapat hindi bababa sa 6 na character ang password!',
    'Please enter a valid email address!': 'Maglagay ng wastong email address!',
    'An error occurred during registration. Please try again.': 'Nagkaroon ng error sa pagpaparehistro. Subukang muli.',
    'An error occurred during login. Please try again.': 'Nagkaroon ng error sa pag-log in. Subukang muli.',
    'An unexpected error occurred. Please try again.': 'Nagkaroon ng hindi inaasahang error. Subukang muli.',
    'Sending Verification Code... ⏳': 'Ipinapadala ang Verification Code... ⏳',
    'Verifying & Updating Password... ⏳': 'Bine-verify at ina-update ang Password... ⏳'
};

const landingEnglishTranslations = Object.fromEntries(
    Object.entries(landingFilipinoTranslations).map(([english, filipino]) => [filipino, english])
);

let landingLanguage = 'en';

function translateLandingText(value, language) {
    const text = value.trim();
    if (!text) return value;

    const translated = language === 'fil'
        ? landingFilipinoTranslations[text]
        : landingEnglishTranslations[text];

    if (!translated) return value;

    const leadingWhitespace = value.match(/^\s*/)[0];
    const trailingWhitespace = value.match(/\s*$/)[0];
    return `${leadingWhitespace}${translated}${trailingWhitespace}`;
}

function translateLandingPage(language) {
    landingLanguage = language;
    document.documentElement.lang = language;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const textNode = walker.currentNode;
        if (textNode.parentElement.closest('#announcementsList')) continue;
        const translated = translateLandingText(textNode.nodeValue, language);
        if (translated !== textNode.nodeValue) textNode.nodeValue = translated;
    }

    document.querySelectorAll('body *').forEach(element => {
        if (element.closest('#announcementsList')) return;
        ['placeholder', 'title', 'alt', 'aria-label'].forEach(attribute => {
            if (!element.hasAttribute(attribute)) return;
            const value = element.getAttribute(attribute);
            const translated = translateLandingText(value, language);
            if (translated !== value) element.setAttribute(attribute, translated);
        });
    });

    document.title = translateLandingText(document.title, language);
}

function setupLanguageSwitcher() {
    const selector = document.getElementById('languageSelect');
    if (!selector) return;

    selector.addEventListener('change', () => translateLandingPage(selector.value));

    const observer = new MutationObserver(() => translateLandingPage(landingLanguage));
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
}


// PAGE LOAD

document.addEventListener('DOMContentLoaded', function () {

    checkLoginStatus();

    loadLatestAnnouncements();

    setupEventListeners();

    setupMobileMenu();

    setupPasswordToggle();

});


function loadLatestAnnouncements() {

    const announcementsList = document.getElementById('announcementsList');

    if (!announcementsList) {
        return;
    }

    fetch('php/get-recent-announcements.php')
        .then(response => {
            if (!response.ok) {
                throw new Error('Unable to fetch announcements.');
            }

            return response.json();
        })
        .then(data => {
            const items = Array.isArray(data.announcements)
                ? data.announcements
                : [];

            announcementsList.innerHTML = '';

            if (!items.length) {
                announcementsList.innerHTML = `
                    <div class="announcement-item">
                        <div class="announcement-date">No updates yet</div>
                        <h3>No recent announcements</h3>
                        <p>There are currently no barangay announcements to display.</p>
                    </div>
                `;
                return;
            }

            items.forEach(item => {
                const announcement = document.createElement('a');
                announcement.className = 'announcement-item';
                announcement.href = 'php/service.php?service=announcements';

                const date = document.createElement('div');
                date.className = 'announcement-date';
                date.textContent = formatAnnouncementDate(item.created_at);

                const title = document.createElement('h3');
                title.textContent = item.title || 'Barangay Announcement';
                announcement.setAttribute('aria-label', `Read announcement: ${title.textContent}`);

                const description = document.createElement('p');
                description.textContent = item.content || 'No details provided.';

                announcement.appendChild(date);
                announcement.appendChild(title);
                announcement.appendChild(description);
                announcementsList.appendChild(announcement);
            });
        })
        .catch(error => {
            console.error('Failed to load announcements:', error);
            announcementsList.innerHTML = `
                <div class="announcement-item">
                    <div class="announcement-date">Unable to load</div>
                    <h3>Announcements currently unavailable</h3>
                    <p>Please refresh the page or try again later.</p>
                </div>
            `;
        });

}


function formatAnnouncementDate(dateString) {

    if (!dateString) {
        return 'Recently';
    }

    const parsedDate = new Date(dateString);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Recently';
    }

    return parsedDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

}


// PASSWORD TOGGLE

function setupPasswordToggle() {

    const eyeIcon = '<svg class="inline-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    const eyeOffIcon = '<svg class="inline-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a14.8 14.8 0 0 1-3.1 3.8M6.2 6.2A15.2 15.2 0 0 0 2 12s3.6 7 10 7a10.6 10.6 0 0 0 3.2-.5"/></svg>';

    document.querySelectorAll('.toggle-password').forEach(btn => {

        btn.addEventListener('click', function (e) {

            e.preventDefault();

            const targetId = this.dataset.target;

            const input = document.getElementById(targetId);

            if (!input) {
                return;
            }

            if (input.type === 'password') {

                input.type = 'text';

                this.innerHTML = eyeOffIcon;
                this.setAttribute('aria-label', 'Hide password');

            } else {

                input.type = 'password';

                this.innerHTML = eyeIcon;
                this.setAttribute('aria-label', 'Show password');

            }

        });

    });

}


// MOBILE MENU

function setupMobileMenu() {

    const hamburger = document.querySelector('.hamburger');

    const navMenu = document.querySelector('.nav-menu');

    if (!hamburger || !navMenu) {
        return;
    }


    // Open / close menu
    hamburger.addEventListener('click', function (e) {

        e.stopPropagation();

        hamburger.classList.toggle('active');

        navMenu.classList.toggle('active');

    });


    // Close menu when clicking navigation links
    document.querySelectorAll('.nav-menu .nav-link').forEach(link => {

        link.addEventListener('click', function () {

            hamburger.classList.remove('active');

            navMenu.classList.remove('active');

        });

    });


    // Close menu when clicking outside
    document.addEventListener('click', function (event) {

        const clickedInsideMenu = navMenu.contains(event.target);

        const clickedHamburger = hamburger.contains(event.target);

        if (
            !clickedInsideMenu &&
            !clickedHamburger &&
            navMenu.classList.contains('active')
        ) {

            hamburger.classList.remove('active');

            navMenu.classList.remove('active');

        }

    });

}


// CHECK LOGIN STATUS

function checkLoginStatus() {

    fetch('php/check-session.php')

        .then(response => {

            if (!response.ok) {

                throw new Error('Unable to check login session.');

            }

            return response.json();

        })

        .then(data => {

            if (data.isLoggedIn) {

                updateNavbarLoggedIn(data.userName, data.profilePic);

            } else {

                updateNavbarLoggedOut();

            }

        })

        .catch(error => {

            console.error(
                'Error checking login status:',
                error
            );

            // Default to logged out
            updateNavbarLoggedOut();

        });

}


// NAVBAR - LOGGED IN

function updateNavbarLoggedIn(userName, profilePic) {

    const navAuth = document.getElementById('nav-auth');

    const navUser = document.getElementById('nav-user');

    const userNameDisplay =
        document.getElementById('userNameDisplay');

    const navUserAvatar =
        document.getElementById('navUserAvatar');

    const navAvatarFallback =
        document.getElementById('navAvatarFallback');


    if (navAuth) {

        navAuth.style.display = 'none';

    }


    if (navUser) {

        navUser.style.display = 'flex';

    }


    if (userNameDisplay) {

        userNameDisplay.textContent =
            userName || 'User';

    }


    if (profilePic) {

        if (navUserAvatar) {

            navUserAvatar.src = profilePic;

            navUserAvatar.style.display = 'block';

        }

        if (navAvatarFallback) {

            navAvatarFallback.style.display = 'none';

        }

    } else {

        if (navUserAvatar) {

            navUserAvatar.style.display = 'none';

        }

        if (navAvatarFallback) {

            navAvatarFallback.style.display = 'inline';

        }

    }

}


// NAVBAR - LOGGED OUT

function updateNavbarLoggedOut() {

    const navAuth = document.getElementById('nav-auth');

    const navUser = document.getElementById('nav-user');


    if (navAuth) {

        navAuth.style.display = 'flex';

    }


    if (navUser) {

        navUser.style.display = 'none';

    }

}


// EVENT LISTENERS

function setupEventListeners() {


    // -----------------------------------------------------
    // SERVICE BUTTONS
    // -----------------------------------------------------

    document.querySelectorAll('.service-btn').forEach(button => {

        /*
         * Only process buttons that actually have
         * data-service.
         *
         * This prevents the Contact link from being
         * processed by handleServiceClick.
         */

        if (button.hasAttribute('data-service')) {

            button.addEventListener(
                'click',
                handleServiceClick
            );

        }

    });


    // -----------------------------------------------------
    // MODALS
    // -----------------------------------------------------

    setupModalControls();


    // -----------------------------------------------------
    // FORMS
    // -----------------------------------------------------

    setupFormSubmissions();


    // -----------------------------------------------------
    // NAVBAR
    // -----------------------------------------------------

    setupNavbarLinks();


    // -----------------------------------------------------
    // USER PROFILE
    // -----------------------------------------------------

    setupProfileHandlers();

}


// HANDLE SERVICE CLICK

function handleServiceClick(e) {

    e.preventDefault();

    const serviceType = e.currentTarget.dataset.service;

    if (serviceType === 'announcements') {
        window.location.href = 'php/service.php?service=announcements';
        return;
    }


    /*
     * IMPORTANT FIX
     *
     * Instead of:
     *
     * e.target.dataset.service
     *
     * we use:
     *
     * e.currentTarget.dataset.service
     *
     * e.currentTarget is ALWAYS the .service-btn
     * that has the event listener.
     */

    // Prevent undefined service
    if (!serviceType) {

        console.error(
            'Service button is missing data-service.'
        );

        return;

    }


    console.log(
        'Selected service:',
        serviceType
    );


    // Check login status first

    fetch('php/check-session.php')

        .then(response => {

            if (!response.ok) {

                throw new Error(
                    'Unable to check session.'
                );

            }

            return response.json();

        })

        .then(data => {

            if (data.isLoggedIn) {

                /*
                 * User is logged in.
                 *
                 * Example:
                 * request
                 * becomes
                 * php/services.php?service=request
                 */

                window.location.href =
                    'php/services.php?service=' +
                    encodeURIComponent(serviceType);

            } else {

                /*
                 * User is NOT logged in.
                 */

                showAlert(

                    'Login Required',

                    'Please log in to access the "' +
                    serviceType +
                    '" service.',

                    function () {

                        openModal('loginModal');

                    }

                );

            }

        })

        .catch(error => {

            console.error(
                'Error checking service access:',
                error
            );

            showAlert(

                'Connection Error',

                'Unable to check your login status. Please try again.',

                function () {

                    closeModal('alertModal');

                }

            );

        });

}


// MODAL CONTROLS

function setupModalControls() {


    // -----------------------------------------------------
    // OPEN MODAL
    // -----------------------------------------------------

    document.querySelectorAll('[data-modal]').forEach(el => {

        el.addEventListener('click', function (e) {

            e.preventDefault();

            const modalId =
                this.dataset.modal;

            if (modalId) {

                openModal(modalId);

            }

        });

    });


    // -----------------------------------------------------
    // CLOSE MODAL
    // -----------------------------------------------------

    document.querySelectorAll('.close').forEach(btn => {

        btn.addEventListener('click', function () {

            const modal =
                this.closest('.modal');

            if (modal) {

                modal.classList.remove('active');

            }

        });

    });


    // -----------------------------------------------------
    // CLICK OUTSIDE MODAL
    // -----------------------------------------------------

    window.addEventListener('click', function (e) {

        if (e.target.classList.contains('modal')) {

            e.target.classList.remove('active');

        }

    });


    // -----------------------------------------------------
    // SWITCH LOGIN / REGISTER
    // -----------------------------------------------------

    document.querySelectorAll('.switch-modal').forEach(link => {

        link.addEventListener('click', function (e) {

            e.preventDefault();

            const currentModal =
                this.closest('.modal');

            const newModalId =
                this.dataset.modal;


            if (currentModal) {

                currentModal.classList.remove(
                    'active'
                );

            }


            setTimeout(function () {

                openModal(newModalId);

            }, 100);

        });

    });


    // -----------------------------------------------------
    // ALERT CANCEL
    // -----------------------------------------------------

    const alertCancel =
        document.getElementById('alertCancel');


    if (alertCancel) {

        alertCancel.addEventListener(
            'click',
            function () {

                closeModal('alertModal');

            }
        );

    }

}


// OPEN MODAL

function openModal(modalId) {

    const modal =
        document.getElementById(modalId);


    if (modal) {

        modal.classList.add('active');

    }

}


// CLOSE MODAL

function closeModal(modalId) {

    const modal =
        document.getElementById(modalId);


    if (modal) {

        modal.classList.remove('active');

    }

}


// FORM SUBMISSIONS

function setupFormSubmissions() {


    // -----------------------------------------------------
    // LOGIN
    // -----------------------------------------------------

    const loginForm =
        document.getElementById('loginForm');


    if (loginForm) {

        loginForm.addEventListener(
            'submit',
            handleLogin
        );

    }


    // -----------------------------------------------------
    // REGISTER
    // -----------------------------------------------------

    const registerForm =
        document.getElementById('registerForm');


    if (registerForm) {

        registerForm.addEventListener(
            'submit',
            handleRegister
        );

    }

}


// LOGIN

function handleLogin(e) {

    e.preventDefault();


    const email =
        document
            .getElementById('loginEmail')
            .value
            .trim();


    const password =
        document
            .getElementById('loginPassword')
            .value;


    if (!email || !password) {

        alert(
            'Please enter email and password.'
        );

        return;

    }


    const formData =
        new FormData();


    formData.append(
        'email',
        email
    );


    formData.append(
        'password',
        password
    );


    fetch('php/login.php', {

        method: 'POST',

        body: formData

    })

    .then(response => {

        if (!response.ok) {

            throw new Error(
                'Login request failed.'
            );

        }

        return response.json();

    })

    .then(data => {

        if (data.success) {

            showSuccessAlert(

                'Login Successful!',

                'Redirecting...',

                function () {

                    location.reload();

                }

            );

        } else {

            alert(
                'Login failed: ' +
                data.message
            );

        }

    })

    .catch(error => {

        console.error(
            'Login error:',
            error
        );

        alert(
            'An error occurred during login. Please try again.'
        );

    });

}


// REGISTER

function handleRegister(e) {

    e.preventDefault();


    const firstName =
        document
            .getElementById('regFirstName')
            .value
            .trim();


    const lastName =
        document
            .getElementById('regLastName')
            .value
            .trim();


    const email =
        document
            .getElementById('regEmail')
            .value
            .trim();


    const password =
        document
            .getElementById('regPassword')
            .value;


    const confirmPassword =
        document
            .getElementById('regConfirmPassword')
            .value;


    // -----------------------------------------------------
    // VALIDATION
    // -----------------------------------------------------

    if (
        !firstName ||
        !lastName ||
        !email ||
        !password ||
        !confirmPassword
    ) {

        alert(
            'All fields are required!'
        );

        return;

    }


    if (password !== confirmPassword) {

        alert(
            'Passwords do not match!'
        );

        return;

    }


    if (password.length < 6) {

        alert(
            'Password must be at least 6 characters!'
        );

        return;

    }


    if (!email.includes('@')) {

        alert(
            'Please enter a valid email address!'
        );

        return;

    }


    // -----------------------------------------------------
    // SEND REGISTRATION
    // -----------------------------------------------------

    const formData =
        new FormData();


    formData.append(
        'firstName',
        firstName
    );


    formData.append(
        'lastName',
        lastName
    );


    formData.append(
        'email',
        email
    );


    formData.append(
        'password',
        password
    );


    fetch('php/register.php', {

        method: 'POST',

        body: formData

    })

    .then(response => {

        if (!response.ok) {

            throw new Error(
                'Registration request failed.'
            );

        }

        return response.json();

    })

    .then(data => {

        if (data.success) {

            showSuccessAlert(

                'Registration Successful!',

                'Redirecting to login...',

                function () {

                    closeModal(
                        'registerModal'
                    );


                    const registerForm =
                        document.getElementById(
                            'registerForm'
                        );


                    if (registerForm) {

                        registerForm.reset();

                    }


                    setTimeout(
                        function () {

                            openModal(
                                'loginModal'
                            );

                        },
                        300
                    );

                }

            );

        } else {

            alert(
                'Registration failed: ' +
                data.message
            );

        }

    })

    .catch(error => {

        console.error(
            'Registration error:',
            error
        );

        alert(
            'An error occurred during registration. Please try again.'
        );

    });

}


// SHOW ALERT

function showAlert(
    title,
    message,
    onProceedCallback
) {

    const alertTitle =
        document.getElementById(
            'alertTitle'
        );


    const alertMessage =
        document.getElementById(
            'alertMessage'
        );


    const alertProceedBtn =
        document.getElementById(
            'alertProceed'
        );


    const alertCancelBtn =
        document.getElementById(
            'alertCancel'
        );


    if (!alertTitle ||
        !alertMessage ||
        !alertProceedBtn) {

        alert(message);

        return;

    }


    alertTitle.textContent =
        title;


    alertMessage.textContent =
        message;


    alertProceedBtn.textContent =
        'Login to Proceed';


    if (alertCancelBtn) {

        alertCancelBtn.style.display =
            'block';

    }


    alertProceedBtn.onclick =
        function () {

            closeModal(
                'alertModal'
            );


            if (onProceedCallback) {

                onProceedCallback();

            }

        };


    openModal(
        'alertModal'
    );

}


// SUCCESS ALERT

function showSuccessAlert(
    title,
    message,
    onCompleteCallback
) {

    const alertTitle =
        document.getElementById(
            'alertTitle'
        );


    const alertMessage =
        document.getElementById(
            'alertMessage'
        );


    const alertProceedBtn =
        document.getElementById(
            'alertProceed'
        );


    const alertCancelBtn =
        document.getElementById(
            'alertCancel'
        );


    if (!alertTitle ||
        !alertMessage ||
        !alertProceedBtn) {

        return;

    }


    alertTitle.textContent =
        title;


    alertMessage.textContent =
        message;


    alertProceedBtn.textContent =
        'OK';


    if (alertCancelBtn) {

        alertCancelBtn.style.display =
            'none';

    }


    alertProceedBtn.onclick =
        function () {

            closeModal(
                'alertModal'
            );


            if (alertCancelBtn) {

                alertCancelBtn.style.display =
                    'block';

            }


            alertProceedBtn.textContent =
                'Login to Proceed';


            if (onCompleteCallback) {

                onCompleteCallback();

            }

        };


    openModal(
        'alertModal'
    );

}


// NAVBAR LINKS

function setupNavbarLinks() {

    document.querySelectorAll(
        '.nav-link'
    ).forEach(link => {

        const href =
            link.getAttribute('href');


        if (!href) {
            return;
        }


        if (href.startsWith('#')) {

            link.addEventListener(
                'click',
                function (e) {

                    e.preventDefault();


                    const targetId =
                        href.substring(1);


                    const targetElement =
                        document.getElementById(
                            targetId
                        );


                    if (targetElement) {

                        targetElement.scrollIntoView({

                            behavior: 'smooth',

                            block: 'start'

                        });

                    }

                }
            );

        }

    });

}


// USER PROFILE MANAGEMENT

function setupProfileHandlers() {

    const navProfileBtn = document.getElementById('navProfileBtn');
    const profileModal = document.getElementById('profileModal');
    const profileCloseBtn = document.getElementById('profileCloseBtn');
    const profileCancelBtn = document.getElementById('profileCancelBtn');
    const profileAvatarTrigger = document.getElementById('profileAvatarTrigger');
    const changePhotoBtn = document.getElementById('changePhotoBtn');
    const profilePicInput = document.getElementById('profilePicInput');
    const profileForm = document.getElementById('profileForm');

    // Open Profile Modal on Navbar Profile Click
    if (navProfileBtn) {
        navProfileBtn.addEventListener('click', function (e) {
            e.preventDefault();
            openModal('profileModal');
            loadUserProfile();
        });
    }

    // Close Profile Modal
    if (profileCloseBtn) {
        profileCloseBtn.addEventListener('click', function () {
            closeModal('profileModal');
            clearProfileStatus();
        });
    }

    if (profileCancelBtn) {
        profileCancelBtn.addEventListener('click', function () {
            closeModal('profileModal');
            clearProfileStatus();
        });
    }

    // Trigger Photo File Selection
    if (profileAvatarTrigger) {
        profileAvatarTrigger.addEventListener('click', function () {
            if (profilePicInput) {
                profilePicInput.click();
            }
        });
    }

    if (changePhotoBtn) {
        changePhotoBtn.addEventListener('click', function () {
            if (profilePicInput) {
                profilePicInput.click();
            }
        });
    }

    // Handle Photo Selection & Instant Preview
    if (profilePicInput) {
        profilePicInput.addEventListener('change', function () {
            const file = this.files[0];
            if (!file) return;

            // Validate file size (5MB max)
            if (file.size > 5 * 1024 * 1024) {
                showProfileStatus('Profile picture must not exceed 5MB.', 'error');
                this.value = '';
                return;
            }

            // Validate image type
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                showProfileStatus('Please select a valid image file (JPG, PNG, WEBP).', 'error');
                this.value = '';
                return;
            }

            // Live preview
            const reader = new FileReader();
            reader.onload = function (e) {
                const modalProfileAvatar = document.getElementById('modalProfileAvatar');
                const modalAvatarFallback = document.getElementById('modalAvatarFallback');
                if (modalProfileAvatar) {
                    modalProfileAvatar.src = e.target.result;
                    modalProfileAvatar.style.display = 'block';
                }
                if (modalAvatarFallback) {
                    modalAvatarFallback.style.display = 'none';
                }
            };
            reader.readAsDataURL(file);
            clearProfileStatus();
        });
    }

    // Handle Profile Form Submit
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
}


// LOAD USER PROFILE DATA

function loadUserProfile() {
    clearProfileStatus();

    fetch('php/get-profile.php')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to retrieve profile data.');
            }
            return response.json();
        })
        .then(data => {
            if (!data.success || !data.user) {
                showProfileStatus(data.message || 'Unable to load profile data.', 'error');
                return;
            }

            const user = data.user;

            // Header info
            const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'User Profile';
            const headerNameEl = document.getElementById('profileHeaderName');
            const headerEmailEl = document.getElementById('profileHeaderEmail');

            if (headerNameEl) headerNameEl.textContent = fullName;
            if (headerEmailEl) headerEmailEl.textContent = user.email || '';

            // Avatar display in modal
            const modalProfileAvatar = document.getElementById('modalProfileAvatar');
            const modalAvatarFallback = document.getElementById('modalAvatarFallback');

            if (user.profilePic) {
                if (modalProfileAvatar) {
                    modalProfileAvatar.src = user.profilePic;
                    modalProfileAvatar.style.display = 'block';
                }
                if (modalAvatarFallback) {
                    modalAvatarFallback.style.display = 'none';
                }
            } else {
                if (modalProfileAvatar) {
                    modalProfileAvatar.style.display = 'none';
                }
                if (modalAvatarFallback) {
                    modalAvatarFallback.style.display = 'block';
                }
            }

            // Also keep navbar avatar in sync
            updateNavbarLoggedIn(fullName, user.profilePic);

            // Populate form inputs
            setInputValue('profileFirstName', user.firstName);
            setInputValue('profileMiddleName', user.middleName);
            setInputValue('profileLastName', user.lastName);
            setInputValue('profileSuffix', user.suffix);
            setInputValue('profileBirthdate', user.birthdate);
            setInputValue('profileGender', user.gender);
            setInputValue('profileCivilStatus', user.civilStatus);
            setInputValue('profileNationality', user.nationality || 'Filipino');

            setInputValue('profileEmail', user.email);
            setInputValue('profileMobilePhone', formatResidentPhone(user.mobilePhone));
            setInputValue('profileStreet', user.street);
            setInputValue('profileBarangay', user.barangay || 'Barangay San Rafael I');
            setInputValue('profileCity', user.city || 'San Jose del Monte');
            setInputValue('profileProvince', user.province || 'Bulacan');
            setInputValue('profileZipCode', user.zipCode || '3024');

            setInputValue('profileIdType', user.idType);
            setInputValue('profileIdNumber', user.idNumber);
            setInputValue('profileEmploymentStatus', user.employmentStatus);
            setInputValue('profileOccupation', user.occupation);
            updateProfileOccupationVisibility();
        })
        .catch(error => {
            console.error('Error loading profile:', error);
            showProfileStatus('Failed to load profile details. Please try again.', 'error');
        });
}

function formatResidentPhone(value) {
    const digits = (value || '').replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return digits.slice(0, 4) + '-' + digits.slice(4);
    return digits.slice(0, 4) + '-' + digits.slice(4, 7) + '-' + digits.slice(7);
}

function updateProfileOccupationVisibility() {
    const statusInput = document.getElementById('profileEmploymentStatus');
    const occupationGroup = document.getElementById('profileOccupationGroup');
    const occupationInput = document.getElementById('profileOccupation');
    if (!statusInput || !occupationGroup || !occupationInput) return;

    const isEmployed = statusInput.value === 'employed';
    occupationGroup.style.display = isEmployed ? 'block' : 'none';
    occupationInput.required = isEmployed;
    occupationInput.disabled = !isEmployed;
    if (!isEmployed) occupationInput.value = '';
}

document.getElementById('profileEmploymentStatus')?.addEventListener('change', updateProfileOccupationVisibility);
document.getElementById('profileMobilePhone')?.addEventListener('input', function () {
    this.value = formatResidentPhone(this.value);
});


// HANDLE PROFILE UPDATE

function handleProfileUpdate(e) {
    e.preventDefault();

    const saveBtn = document.getElementById('saveProfileBtn');
    const btnText = saveBtn ? saveBtn.querySelector('.btn-text') : null;
    const btnSpinner = saveBtn ? saveBtn.querySelector('.btn-spinner') : null;

    const firstName = (document.getElementById('profileFirstName')?.value || '').trim();
    const lastName = (document.getElementById('profileLastName')?.value || '').trim();
    const mobilePhoneInput = document.getElementById('profileMobilePhone');
    const mobilePhone = (mobilePhoneInput?.value || '').trim();
    const currentPassword = document.getElementById('profileCurrentPassword')?.value || '';
    const newPassword = document.getElementById('profileNewPassword')?.value || '';
    const confirmPassword = document.getElementById('profileConfirmPassword')?.value || '';

    if (!firstName || !lastName) {
        showProfileStatus('First name and last name are required.', 'error');
        return;
    }

    if (!mobilePhone) {
        showProfileStatus('Mobile phone number is required.', 'error');
        return;
    }

    if (!/^09\d{2}-\d{3}-\d{4}$/.test(mobilePhone)) {
        showProfileStatus('Enter a valid mobile number in the format 09XX-XXX-YYYY.', 'error');
        mobilePhoneInput?.focus();
        return;
    }

    if (currentPassword || newPassword || confirmPassword) {
        if (!currentPassword || !newPassword || !confirmPassword) {
            showProfileStatus('Enter your current password, new password, and confirmation to change your password.', 'error');
            return;
        }
        if (newPassword.length < 8) {
            showProfileStatus('New password must be at least 8 characters.', 'error');
            return;
        }
        if (newPassword !== confirmPassword) {
            showProfileStatus('New password and confirmation do not match.', 'error');
            return;
        }
    }

    // Set loading button state
    if (saveBtn) saveBtn.disabled = true;
    if (btnText) btnText.style.display = 'none';
    if (btnSpinner) btnSpinner.style.display = 'inline';

    clearProfileStatus();

    const formData = new FormData(this);

    // Explicitly ensure profile picture file is appended
    const profilePicInput = document.getElementById('profilePicInput');
    if (profilePicInput && profilePicInput.files && profilePicInput.files.length > 0) {
        formData.set('profilePic', profilePicInput.files[0]);
    }

    // Ensure email is passed even if disabled in form
    const emailVal = document.getElementById('profileEmail')?.value;
    if (emailVal) {
        formData.set('email', emailVal);
    }

    fetch('php/update-profile.php', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Profile update request failed (HTTP ' + response.status + ').');
        }
        return response.json();
    })
    .then(data => {
        const modalContent = document.querySelector('.profile-modal-content');
        if (modalContent) modalContent.scrollTop = 0;

        if (data.success) {
            showProfileStatus(data.message || 'Profile updated successfully!', 'success');

            // Update UI with newly returned data
            const updatedName = data.user?.userName || (firstName + ' ' + lastName);
            const updatedPic = data.user?.profilePic || null;

            const headerNameEl = document.getElementById('profileHeaderName');
            if (headerNameEl) headerNameEl.textContent = updatedName;

            updateNavbarLoggedIn(updatedName, updatedPic);

            // Update modal avatar
            if (updatedPic) {
                const modalProfileAvatar = document.getElementById('modalProfileAvatar');
                const modalAvatarFallback = document.getElementById('modalAvatarFallback');
                if (modalProfileAvatar) {
                    modalProfileAvatar.src = updatedPic;
                    modalProfileAvatar.style.display = 'block';
                }
                if (modalAvatarFallback) {
                    modalAvatarFallback.style.display = 'none';
                }
            }

            // Reset file input
            if (profilePicInput) profilePicInput.value = '';
            ['profileCurrentPassword', 'profileNewPassword', 'profileConfirmPassword'].forEach(id => {
                const input = document.getElementById(id);
                if (input) input.value = '';
            });

            // Automatically close modal after brief delay or user can continue
            setTimeout(() => {
                const statusEl = document.getElementById('profileStatusMessage');
                if (statusEl && statusEl.classList.contains('success')) {
                    closeModal('profileModal');
                    clearProfileStatus();
                }
            }, 1800);
        } else {
            showProfileStatus(data.message || 'Failed to update profile.', 'error');
        }
    })
    .catch(error => {
        console.error('Error updating profile:', error);
        const modalContent = document.querySelector('.profile-modal-content');
        if (modalContent) modalContent.scrollTop = 0;
        showProfileStatus('Error saving profile: ' + error.message, 'error');
    })
    .finally(() => {
        // Reset loading button state
        if (saveBtn) saveBtn.disabled = false;
        if (btnText) btnText.style.display = 'inline';
        if (btnSpinner) btnSpinner.style.display = 'none';
    });
}


// HELPER UTILITIES FOR PROFILE

function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.value = (value !== null && value !== undefined) ? value : '';
    }
}

function showProfileStatus(message, type) {
    const statusEl = document.getElementById('profileStatusMessage');
    if (!statusEl) return;

    statusEl.textContent = message;
    statusEl.className = 'profile-status ' + (type === 'success' ? 'success' : 'error');
    statusEl.style.display = 'block';
}

function clearProfileStatus() {
    const statusEl = document.getElementById('profileStatusMessage');
    if (statusEl) {
        statusEl.textContent = '';
        statusEl.className = 'profile-status';
        statusEl.style.display = 'none';
    }
}

// FORGOT PASSWORD MODAL & FLOW

document.getElementById('forgotPasswordLink')?.addEventListener('click', function(e) {
    e.preventDefault();
    if (typeof closeModal === 'function') closeModal('loginModal');
    if (typeof openModal === 'function') openModal('forgotPasswordModal');
    resetForgotModal();
});

document.getElementById('backToLoginFromForgot')?.addEventListener('click', function(e) {
    e.preventDefault();
    if (typeof closeModal === 'function') closeModal('forgotPasswordModal');
    if (typeof openModal === 'function') openModal('loginModal');
});

function resetForgotModal() {
    const s1 = document.getElementById('forgotStep1');
    const s2 = document.getElementById('forgotStep2');
    const alertBox = document.getElementById('forgotAlert');
    if (s1) s1.style.display = 'block';
    if (s2) s2.style.display = 'none';
    if (alertBox) alertBox.style.display = 'none';
    document.getElementById('forgotStep1Form')?.reset();
    document.getElementById('forgotStep2Form')?.reset();
}

function showForgotAlert(msg, isSuccess) {
    const alertBox = document.getElementById('forgotAlert');
    if (!alertBox) return;
    alertBox.style.display = 'block';
    alertBox.style.background = isSuccess ? '#c6f6d5' : '#fed7d7';
    alertBox.style.color = isSuccess ? '#22543d' : '#9b2c2c';
    alertBox.style.border = isSuccess ? '1px solid #9ae6b4' : '1px solid #feb2b2';
    alertBox.textContent = msg;
}

// FORGOT STEP 1: REQUEST CODE
document.getElementById('forgotStep1Form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSendResetCode');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending Verification Code... ⏳'; }

    const formData = new FormData(this);
    fetch('php/forgot-password.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        showForgotAlert(data.message, data.success);
        if (data.success) {
            document.getElementById('forgotStep2Email').value = data.email;
            document.getElementById('forgotStep1').style.display = 'none';
            document.getElementById('forgotStep2').style.display = 'block';
        }
    })
    .catch(err => {
        showForgotAlert('An unexpected error occurred. Please try again.', false);
    })
    .finally(() => {
        if (btn) { btn.disabled = false; btn.textContent = 'Send Reset Verification Code 📧'; }
    });
});

// FORGOT STEP 2: VERIFY CODE & RESET PASSWORD
document.getElementById('forgotStep2Form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = document.getElementById('btnConfirmResetPass');
    if (btn) { btn.disabled = true; btn.textContent = 'Verifying & Updating Password... ⏳'; }

    const formData = new FormData(this);
    fetch('php/forgot-password.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        showForgotAlert(data.message, data.success);
        if (data.success) {
            setTimeout(() => {
                if (typeof closeModal === 'function') closeModal('forgotPasswordModal');
                if (typeof openModal === 'function') openModal('loginModal');
            }, 2000);
        } else {
            if (btn) { btn.disabled = false; btn.textContent = 'Confirm & Reset Password 🔒'; }
        }
    })
    .catch(err => {
        showForgotAlert('An unexpected error occurred. Please try again.', false);
        if (btn) { btn.disabled = false; btn.textContent = 'Confirm & Reset Password 🔒'; }
    });
});