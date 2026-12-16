// ==========================================================================
// VARIABLES GLOBALES PARTAGÉES (DISPONIBILITÉS & TARIFS)
// ==========================================================================
let globalDatesOccupees = [];
let globalGrilleTarifs = {};

// ==========================================================================
// 1. NAVIGATION ENTRE LES PAGES, HISTORIQUE URL & MENU MOBILE
// ==========================================================================
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) navMenu.classList.toggle('active');
}

function showPage(pageId, updateHistory = true) {
    const validPages = ['accueil', 'appartement', 'valloire', 'disponibilites', 'tarifs', 'contact'];
    if (!validPages.includes(pageId)) pageId = 'accueil';

    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + pageId) {
            link.classList.add('active');
        }
    });

    if (updateHistory) {
        const newHash = pageId === 'accueil' ? window.location.pathname : '#' + pageId;
        history.pushState({ page: pageId }, '', newHash);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateTo(pageId, event) {
    if (event) event.preventDefault();
    showPage(pageId, true);
}

function reserverDirectly(event) {
    if (event) event.preventDefault();
    showPage('disponibilites', true);
    
    setTimeout(() => {
        const target = document.getElementById('section-reservation');
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    }, 100);
}

// Gestion du bouton Retour/Suivant du navigateur (mobile & desktop)
window.addEventListener('popstate', function(event) {
    const pageFromHash = window.location.hash ? window.location.hash.substring(1) : 'accueil';
    const targetPage = (event.state && event.state.page) ? event.state.page : pageFromHash;
    showPage(targetPage, false);
});

document.addEventListener('DOMContentLoaded', function() {
    // Ouvrir directement le bon onglet si l'URL contient un #hash au chargement
    if (window.location.hash) {
        const initialPage = window.location.hash.substring(1);
        if (initialPage === 'section-reservation') {
            showPage('disponibilites', false);
        } else {
            showPage(initialPage, false);
        }
    }

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('href').substring(1);
            showPage(pageId, true);
            
            const navMenu = document.querySelector('.nav-menu');
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
            }
        });
    });
});

// ==========================================================================
// 2. GALERIE DE PHOTOS ET LIGHTBOX
// ==========================================================================
function filterGallery(category, clickedBtn) {
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    if (clickedBtn) {
        clickedBtn.classList.add('active');
    }

    const items = document.querySelectorAll('#appartement .gallery-item');
    const lowerCategory = category.toLowerCase();

    items.forEach(item => {
        if (item.classList.contains(lowerCategory)) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');
    
    let currentActiveItems = [];
    let currentIndex = 0;

    document.addEventListener('click', function(e) {
        const clickedItem = e.target.closest('.gallery-item');
        if (!clickedItem) return;

        currentActiveItems = Array.from(document.querySelectorAll('.page.active .gallery-item.active'));
        currentIndex = currentActiveItems.indexOf(clickedItem);

        if (currentIndex !== -1) {
            openLightbox();
        }
    });

    function openLightbox() {
        if (!currentActiveItems[currentIndex]) return;
        const targetImg = currentActiveItems[currentIndex].querySelector('img');
        lightboxImg.src = targetImg.src;
        lightboxImg.alt = targetImg.alt;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function nextImage() {
        if (currentActiveItems.length === 0) return;
        currentIndex = (currentIndex + 1) % currentActiveItems.length;
        openLightbox();
    }

    function prevImage() {
        if (currentActiveItems.length === 0) return;
        currentIndex = (currentIndex - 1 + currentActiveItems.length) % currentActiveItems.length;
        openLightbox();
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    if (nextBtn) nextBtn.addEventListener('click', nextImage);
    if (prevBtn) prevBtn.addEventListener('click', prevImage);
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    if (lightbox) {
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
                closeLightbox();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (!lightbox || !lightbox.classList.contains('active')) return;
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'Escape') closeLightbox();
    });
});

// ==========================================================================
// 3. GESTION DES POP-UPS (RÉSERVATION & CONTACT) + TOUCHE ÉCHAP
// ==========================================================================
const modalResa = document.getElementById("modalReservation");
const btnOuvrirResa = document.getElementById("btnOuvrirResa");
const closeBtnResa = document.querySelector(".close-btn-resa");

function ouvrirModalReservation(dateDebutStr = null, dateFinStr = null) {
    if (!modalResa) return;
    modalResa.style.display = "block";

    const inputArrivee = document.getElementById("dateArrivee");
    const inputDepart = document.getElementById("dateDepart");

    if (dateDebutStr && inputArrivee) {
        inputArrivee.value = dateDebutStr;
    }
    if (dateFinStr && inputDepart) {
        inputDepart.value = dateFinStr;
    }
    if (dateDebutStr || dateFinStr) {
        verifierEtCalculerSejour();
    }
}

if (btnOuvrirResa) {
    btnOuvrirResa.addEventListener("click", () => ouvrirModalReservation());
}
if (closeBtnResa && modalResa) {
    closeBtnResa.addEventListener("click", () => modalResa.style.display = "none");
}

const modalContact = document.getElementById("modalContact");
const btnContact = document.getElementById("btnContact");
const closeBtnContact = document.querySelector(".close-btn-contact");

if (btnContact && modalContact) {
    btnContact.addEventListener("click", () => modalContact.style.display = "block");
}
if (closeBtnContact && modalContact) {
    closeBtnContact.addEventListener("click", () => modalContact.style.display = "none");
}

// Fermeture clic extérieur
window.addEventListener("click", (e) => {
    if (e.target === modalResa) modalResa.style.display = "none";
    if (e.target === modalContact) modalContact.style.display = "none";
});

// Fermeture avec la touche Échap
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (modalResa && modalResa.style.display === "block") modalResa.style.display = "none";
        if (modalContact && modalContact.style.display === "block") modalContact.style.display = "none";
    }
});

// ENVOI AJAX — FORMULAIRE DE RÉSERVATION
const reservationForm = document.getElementById("reservationForm");
if (reservationForm) {
    reservationForm.addEventListener("submit", function(e) {
        e.preventDefault();
        
        const status = document.getElementById("form-status");
        const btnSubmit = reservationForm.querySelector('button[type="submit"]');
        const originalBtnText = btnSubmit.innerHTML;
        const lang = localStorage.getItem('site_lang') || 'fr';
        
        btnSubmit.innerHTML = lang === 'en' ? "Sending..." : "Envoi...";
        btnSubmit.disabled = true;

        fetch(reservationForm.action, {
            method: "POST",
            body: new FormData(reservationForm),
            headers: { 'Accept': 'application/json' }
        }).then(response => {
            if (response.ok) {
                status.style.display = "block";
                status.style.backgroundColor = "#eafaf1";
                status.style.color = "#27ae60";
                status.innerHTML = lang === 'en' 
                    ? "Booking request sent!" 
                    : "Demande de réservation envoyée !";
                
                reservationForm.reset();
                const estBox = document.getElementById("sejour-estimation");
                if (estBox) estBox.style.display = "none";
                
                setTimeout(() => {
                    status.style.display = "none";
                    modalResa.style.display = "none";
                }, 3000);
            } else {
                status.style.display = "block";
                status.style.backgroundColor = "#fdf3f2";
                status.style.color = "#c0392b";
                status.innerHTML = lang === 'en' ? "Oops! Something went wrong." : "Oups ! Un problème est survenu.";
            }
        }).catch(() => {
            status.style.display = "block";
            status.style.backgroundColor = "#fdf3f2";
            status.style.color = "#c0392b";
            status.innerHTML = lang === 'en' ? "Internet connection error." : "Problème de connexion internet.";
        }).finally(() => {
            btnSubmit.innerHTML = originalBtnText;
            btnSubmit.disabled = false;
        });
    });
}

// ENVOI AJAX — FORMULAIRE DE CONTACT
const contactForm = document.getElementById("contactForm");
if (contactForm) {
    contactForm.addEventListener("submit", function(e) {
        e.preventDefault();
        
        const status = document.getElementById("contact-form-status");
        const btnSubmit = contactForm.querySelector('button[type="submit"]');
        const originalBtnText = btnSubmit.innerHTML;
        const lang = localStorage.getItem('site_lang') || 'fr';
        
        btnSubmit.innerHTML = lang === 'en' ? "Sending..." : "Envoi...";
        btnSubmit.disabled = true;

        fetch(contactForm.action, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { 'Accept': 'application/json' }
        }).then(response => {
            if (response.ok) {
                status.style.display = "block";
                status.style.backgroundColor = "#eafaf1";
                status.style.color = "#27ae60";
                status.innerHTML = lang === 'en' 
                    ? "Message sent!" 
                    : "Message bien envoyé !";
                
                contactForm.reset();
                
                setTimeout(() => {
                    status.style.display = "none";
                    modalContact.style.display = "none";
                }, 3000);
            } else {
                status.style.display = "block";
                status.style.backgroundColor = "#fdf3f2";
                status.style.color = "#c0392b";
                status.innerHTML = lang === 'en' ? "Oops! Something went wrong." : "Oups ! Un problème est survenu.";
            }
        }).catch(() => {
            status.style.display = "block";
            status.style.backgroundColor = "#fdf3f2";
            status.style.color = "#c0392b";
            status.innerHTML = lang === 'en' ? "Internet connection error." : "Problème de connexion internet.";
        }).finally(() => {
            btnSubmit.innerHTML = originalBtnText;
            btnSubmit.disabled = false;
        });
    });
}

// ==========================================================================
// 4. CALENDRIER DE DISPONIBILITÉS ET TARIFS (FIREBASE)
// ==========================================================================
const NOMS_MOIS = [
    "janvier", "février", "mars", "avril", "mai", "juin", 
    "juillet", "août", "septembre", "octobre", "novembre", "décembre"
];
const NOMS_MOIS_EN = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
];

document.addEventListener("DOMContentLoaded", initCalendrier);

async function initCalendrier() {
    const grillePrincipale = document.getElementById("annualCalendarGrid");
    if (!grillePrincipale) return;

    generer12MoisGlissants([], {});
    afficherTarifsLinge({});

    try {
        const urlIcsFirebase = "https://firebasestorage.googleapis.com/v0/b/rochersaintpierre1h.firebasestorage.app/o/calendrier_site.ics?alt=media&v=" + Date.now();
        const urlTarifsFirebase = "https://firebasestorage.googleapis.com/v0/b/rochersaintpierre1h.firebasestorage.app/o/tarifs_site.json?alt=media&v=" + Date.now();
        const urlLingeFirebase = "https://firebasestorage.googleapis.com/v0/b/rochersaintpierre1h.firebasestorage.app/o/linge_site.json?alt=media&v=" + Date.now();

        const [responseIcs, responseTarifs, responseLinge] = await Promise.all([
            fetch(urlIcsFirebase),
            fetch(urlTarifsFirebase).catch(() => ({ ok: false })),
            fetch(urlLingeFirebase).catch(() => ({ ok: false }))
        ]);

        let datesOccupees = [];
        let grilleTarifs = {};
        let lingeSite = {};

        if (responseIcs.ok) {
            const texteICS = await responseIcs.text();
            if (texteICS.includes("BEGIN:VCALENDAR")) {
                datesOccupees = extraireDatesDepuisICS(texteICS);
            }
        }

        if (responseTarifs.ok) {
            grilleTarifs = await responseTarifs.json();
        }

        if (responseLinge.ok) {
            lingeSite = await responseLinge.json();
        }

        globalDatesOccupees = datesOccupees;
        globalGrilleTarifs = grilleTarifs;

        generer12MoisGlissants(datesOccupees, grilleTarifs);
        genererTableauTarifs(datesOccupees, grilleTarifs);
        afficherTarifsLinge(lingeSite);

        const savedLang = localStorage.getItem('site_lang') || 'fr';
        setLanguage(window.location.pathname.includes('/en') ? 'en' : 'fr', true);

    } catch (err) {
        console.error("Erreur de lecture Firebase :", err);
    }
}

function extraireDatesDepuisICS(texte) {
    const dates = [];
    const texteDeplie = texte.replace(/\r?\n[ \t]/g, "");
    const lignes = texteDeplie.split(/\r?\n/);
    let dateDebut = null; let dateFin = null;

    lignes.forEach(ligne => {
        const l = ligne.trim();
        if (l.startsWith("DTSTART")) {
            const match = l.match(/\d{8}/);
            if (match) dateDebut = parseYYYYMMDD(match[0]);
        } 
        else if (l.startsWith("DTEND")) {
            const match = l.match(/\d{8}/);
            if (match) dateFin = parseYYYYMMDD(match[0]);
        } 
        else if (l.startsWith("END:VEVENT")) {
            if (dateDebut && dateFin) {
                let courant = new Date(dateDebut);
                while (courant < dateFin) {
                    dates.push(formaterDateCle(courant));
                    courant.setDate(courant.getDate() + 1);
                }
            }
            dateDebut = null; dateFin = null;
        }
    });
    return Array.from(new Set(dates));
}

function parseYYYYMMDD(str) {
    const annee = parseInt(str.substring(0, 4), 10);
    const mois = parseInt(str.substring(4, 6), 10) - 1;
    const jour = parseInt(str.substring(6, 8), 10);
    return new Date(annee, mois, jour, 12, 0, 0);
}

function formaterDateCle(date) {
    const a = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const j = String(date.getDate()).padStart(2, '0');
    return `${a}-${m}-${j}`;
}

function getInfosSemaine(dateCle, datesOccupees, grilleTarifs) {
    const dateJour = new Date(dateCle + 'T12:00:00');
    const jourSemaine = dateJour.getDay();
    const diffSamedi = jourSemaine === 6 ? 0 : (jourSemaine === 0 ? -1 : -(jourSemaine + 1));
    
    const samediDebut = new Date(dateJour);
    samediDebut.setDate(samediDebut.getDate() + diffSamedi);
    const dateCleSemaine = formaterDateCle(samediDebut);

    const samediFin = new Date(samediDebut);
    samediFin.setDate(samediFin.getDate() + 7);
    const dateCleFinSemaine = formaterDateCle(samediFin);

    let estOccupe = false;
    for (let i = 0; i < 7; i++) {
        let testDate = new Date(samediDebut);
        testDate.setDate(samediDebut.getDate() + i);
        if (datesOccupees.includes(formaterDateCle(testDate))) {
            estOccupe = true;
            break;
        }
    }

    const prix = grilleTarifs[dateCleSemaine] || "Sur demande";
    return { estOccupe, prix, dateCleSemaine, dateCleFinSemaine, samediDebut, samediFin };
}

function generer12MoisGlissants(datesOccupees, grilleTarifs) {
    const grillePrincipale = document.getElementById("annualCalendarGrid");
    if (!grillePrincipale) return;
    
    grillePrincipale.innerHTML = "";

    const aujourdhui = new Date();
    const aujourdhuiCle = formaterDateCle(aujourdhui);
    let anneeCourante = aujourdhui.getFullYear();
    let moisCourant = aujourdhui.getMonth();
    const currentLang = localStorage.getItem('site_lang') || 'fr';

    for (let m = 0; m < 12; m++) {
        const boiteMois = document.createElement("div");
        boiteMois.className = "month-box";

        const titre = document.createElement("div");
        titre.className = "month-title";
        titre.innerHTML = `<span data-fr="${NOMS_MOIS[moisCourant]} ${anneeCourante}" data-en="${NOMS_MOIS_EN[moisCourant]} ${anneeCourante}">${NOMS_MOIS[moisCourant]} ${anneeCourante}</span>`;
        boiteMois.appendChild(titre);

        const labelsSemaine = document.createElement("div");
        labelsSemaine.className = "week-days-labels";
        const labelsFr = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];
        const labelsEn = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
        
        labelsFr.forEach((lettre, index) => {
            const divLettre = document.createElement("div");
            divLettre.innerHTML = `<span data-fr="${lettre}" data-en="${labelsEn[index]}">${lettre}</span>`;
            labelsSemaine.appendChild(divLettre);
        });
        boiteMois.appendChild(labelsSemaine);

        const grilleJours = document.createElement("div");
        grilleJours.className = "days-grid";

        let premierJourIndex = new Date(anneeCourante, moisCourant, 1).getDay();
        premierJourIndex = premierJourIndex === 0 ? 6 : premierJourIndex - 1;

        const totalJoursMois = new Date(anneeCourante, moisCourant + 1, 0).getDate();

        for (let vide = 0; vide < premierJourIndex; vide++) {
            const caseVide = document.createElement("div");
            caseVide.className = "day-cell empty";
            grilleJours.appendChild(caseVide);
        }

        for (let jour = 1; jour <= totalJoursMois; jour++) {
            const dateActuelle = new Date(anneeCourante, moisCourant, jour);
            const dateCle = formaterDateCle(dateActuelle);

            const caseJour = document.createElement("div");
            caseJour.textContent = jour;

            const infosSemaine = getInfosSemaine(dateCle, datesOccupees, grilleTarifs);

            if (datesOccupees.includes(dateCle)) {
                caseJour.className = "day-cell occupe"; 
                caseJour.setAttribute("data-tooltip-fr", "Occupé / Réservé");
                caseJour.setAttribute("data-tooltip-en", "Booked / Unavailable");
            } else {
                caseJour.className = "day-cell libre";
                caseJour.setAttribute("data-tooltip-fr", infosSemaine.estOccupe ? "Semaine partiellement occupée — Cliquer pour réserver" : `Tarif semaine : ${infosSemaine.prix} € — Cliquer pour réserver`);
                caseJour.setAttribute("data-tooltip-en", infosSemaine.estOccupe ? "Partially booked — Click to book" : `Weekly rate: €${infosSemaine.prix} — Click to book`);

                // Rendre le jour libre cliquable pour ouvrir la réservation pré-remplie
                if (dateCle >= aujourdhuiCle) {
                    caseJour.addEventListener("click", () => {
                        if (!infosSemaine.estOccupe && infosSemaine.dateCleSemaine >= aujourdhuiCle) {
                            ouvrirModalReservation(infosSemaine.dateCleSemaine, infosSemaine.dateCleFinSemaine);
                        } else {
                            const lendemain = new Date(dateActuelle);
                            lendemain.setDate(lendemain.getDate() + 1);
                            ouvrirModalReservation(dateCle, formaterDateCle(lendemain));
                        }
                    });
                }
            }

            caseJour.setAttribute("data-tooltip", caseJour.getAttribute("data-tooltip-" + currentLang));
            grilleJours.appendChild(caseJour);
        }

        boiteMois.appendChild(grilleJours);
        grillePrincipale.appendChild(boiteMois);

        moisCourant++;
        if (moisCourant > 11) {
            moisCourant = 0;
            anneeCourante++;
        }
    }
}

function genererTableauTarifs(datesOccupees, grilleTarifs) {
    const container = document.getElementById("tarifs-container");
    if (!container) return;
    container.innerHTML = "";

    const aujourdhui = new Date();
    let dateDebutBoucle = new Date(aujourdhui);
    while(dateDebutBoucle.getDay() !== 6) {
        dateDebutBoucle.setDate(dateDebutBoucle.getDate() + 1);
    }

    let moisCourant = -1;
    let gridMois = null;

    for (let i = 0; i < 52; i++) {
        const dateSamediDebut = new Date(dateDebutBoucle);
        dateSamediDebut.setDate(dateSamediDebut.getDate() + (i * 7));
        
        const dateSamediFin = new Date(dateSamediDebut);
        dateSamediFin.setDate(dateSamediFin.getDate() + 7);

        let moisDeLaSemaine = dateSamediDebut.getMonth();
        if (moisDeLaSemaine !== moisCourant) {
            moisCourant = moisDeLaSemaine;
            
            const sectionMois = document.createElement("div");
            sectionMois.className = "tarif-month-section";
            
            const titreMois = document.createElement("h3");
            titreMois.className = "tarif-month-title";
            titreMois.innerHTML = `<span data-fr="${NOMS_MOIS[moisCourant]} ${dateSamediDebut.getFullYear()}" data-en="${NOMS_MOIS_EN[moisCourant]} ${dateSamediDebut.getFullYear()}">${NOMS_MOIS[moisCourant]} ${dateSamediDebut.getFullYear()}</span>`;
            
            gridMois = document.createElement("div");
            gridMois.className = "tarifs-grid";
            
            sectionMois.appendChild(titreMois);
            sectionMois.appendChild(gridMois);
            container.appendChild(sectionMois);
        }

        const dateCle = formaterDateCle(dateSamediDebut);
        const dateCleFin = formaterDateCle(dateSamediFin);
        const infosSemaine = getInfosSemaine(dateCle, datesOccupees, grilleTarifs);

        const carte = document.createElement("div");
        carte.className = `tarif-card ${infosSemaine.estOccupe ? 'occupe' : 'libre'}`;

        const mDebut = dateSamediDebut.getMonth();
        const mFin = dateSamediFin.getMonth();
        const phraseFr = `Du ${dateSamediDebut.getDate()} au ${dateSamediFin.getDate()} ${NOMS_MOIS[mFin]}`;
        const phraseEn = mDebut === mFin
            ? `${NOMS_MOIS_EN[mFin]} ${dateSamediDebut.getDate()} to ${dateSamediFin.getDate()}`
            : `${NOMS_MOIS_EN[mDebut].slice(0, 3)} ${dateSamediDebut.getDate()} to ${NOMS_MOIS_EN[mFin].slice(0, 3)} ${dateSamediFin.getDate()}`;
        const htmlDates = `<div class="tc-date"><span data-fr="${phraseFr}" data-en="${phraseEn}">${phraseFr}</span></div>`;

        let htmlPrix = "";
        if (infosSemaine.estOccupe) {
            htmlPrix = `<div class="tc-price"><span class="badge-occupe" data-fr="Réservé" data-en="Booked">Réservé</span></div>`;
        } else {
            htmlPrix = `<div class="tc-price"><strong data-fr="${infosSemaine.prix} €" data-en="€${infosSemaine.prix}">${infosSemaine.prix} €</strong></div>`;
            carte.style.cursor = "pointer";
            carte.addEventListener("click", () => {
                showPage('disponibilites', true);
                ouvrirModalReservation(dateCle, dateCleFin);
            });
        }

        carte.innerHTML = htmlDates + htmlPrix;
        gridMois.appendChild(carte);
    }
}

function afficherTarifsLinge(lingeSite) {
    const items = [
        { id: "linge-prix-lit-double", val: lingeSite?.litDoubleFacture },
        { id: "linge-prix-lit-simple", val: lingeSite?.litSimpleFacture },
        { id: "linge-prix-serviette", val: lingeSite?.servietteFacture },
        { id: "linge-prix-tapis", val: lingeSite?.tapisFacture }
    ];

    items.forEach(({ id, val }) => {
        const cell = document.getElementById(id);
        if (!cell) return;

        if (val !== undefined && val !== null && val !== "" && !isNaN(Number(val))) {
            const montant = Number(val);
            cell.innerHTML = `<span data-fr="${montant} €" data-en="€${montant}">${montant} €</span>`;
        } else {
            cell.innerHTML = `<span data-fr="Sur demande" data-en="On request">Sur demande</span>`;
        }
    });
}

// ==========================================================================
// 5. TRADUCTION DU SITE (FR / EN) & REDIRECTION SEO /en/
// ==========================================================================
function setLanguage(lang, isInitialLoad = false) {
    const isEnPath = window.location.pathname.includes('/en');

    // Si l'utilisateur clique sur un drapeau qui correspond à l'autre URL, on redirige proprement
    if (!isInitialLoad) {
        if (lang === 'en' && !isEnPath) {
            localStorage.setItem('site_lang', 'en');
            window.location.href = 'en/' + window.location.hash;
            return;
        }
        if (lang === 'fr' && isEnPath) {
            localStorage.setItem('site_lang', 'fr');
            window.location.href = '../' + window.location.hash;
            return;
        }
    }

    document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById('btn-' + lang);
    if (activeBtn) activeBtn.classList.add('active');

    document.querySelectorAll('[data-' + lang + ']').forEach(el => {
        el.innerHTML = el.getAttribute('data-' + lang);
    });

    document.querySelectorAll('[data-tooltip-' + lang + ']').forEach(el => {
        el.setAttribute('data-tooltip', el.getAttribute('data-tooltip-' + lang));
    });

    document.querySelectorAll('[placeholder]').forEach(el => {
        if (el.hasAttribute('data-placeholder-' + lang)) {
            el.setAttribute('placeholder', el.getAttribute('data-placeholder-' + lang));
        }
    });

    localStorage.setItem('site_lang', lang);
    verifierEtCalculerSejour();
}

document.addEventListener('DOMContentLoaded', () => {
    const isEnPath = window.location.pathname.includes('/en');
    const activeLang = isEnPath ? 'en' : 'fr';
    setLanguage(activeLang, true);
});

// ==========================================================================
// 6. GESTION DES DATES, VÉRIFICATION DISPO & CALCULATEUR AUTOMATIQUE
// ==========================================================================
function verifierEtCalculerSejour() {
    const inputArrivee = document.getElementById("dateArrivee");
    const inputDepart = document.getElementById("dateDepart");
    const selectAdultes = document.getElementById("nombreAdultes");
    const warningBox = document.getElementById("date-conflict-warning");
    const estimationBox = document.getElementById("sejour-estimation");
    const estimationInput = document.getElementById("estimationInput");
    const btnSubmit = document.getElementById("btnSubmitResa");

    if (!inputArrivee || !inputDepart || !warningBox || !estimationBox) return;

    const lang = localStorage.getItem('site_lang') || 'fr';

    if (!inputArrivee.value || !inputDepart.value) {
        warningBox.style.display = "none";
        estimationBox.style.display = "none";
        if (btnSubmit) btnSubmit.disabled = false;
        return;
    }

    const d1 = new Date(inputArrivee.value + 'T12:00:00');
    const d2 = new Date(inputDepart.value + 'T12:00:00');
    const nbNuits = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));

    if (nbNuits <= 0) {
        warningBox.style.display = "none";
        estimationBox.style.display = "none";
        return;
    }

    // 1. Vérification de conflit avec les dates déjà occupées
    let conflit = false;
    let curseur = new Date(d1);
    while (curseur < d2) {
        if (globalDatesOccupees.includes(formaterDateCle(curseur))) {
            conflit = true;
            break;
        }
        curseur.setDate(curseur.getDate() + 1);
    }

    if (conflit) {
        warningBox.style.display = "block";
        warningBox.innerHTML = lang === 'en'
            ? "⚠️ Some dates in your selection are already booked. Please choose available dates."
            : "⚠️ Certaines dates de votre sélection sont déjà réservées. Merci de choisir un créneau disponible.";
        estimationBox.style.display = "none";
        if (btnSubmit) btnSubmit.disabled = true;
        return;
    } else {
        warningBox.style.display = "none";
        if (btnSubmit) btnSubmit.disabled = false;
    }

    // 2. Calcul automatique du tarif estimé
    const adultes = selectAdultes ? parseInt(selectAdultes.value, 10) : 2;
    const menage = 75;
    const taxeSejour = Number((adultes * nbNuits * 1.87).toFixed(2));

    let loyerTotal = 0;
    let tarifTrouve = true;
    let jourCalcul = new Date(d1);

    for (let i = 0; i < nbNuits; i++) {
        const infos = getInfosSemaine(formaterDateCle(jourCalcul), globalDatesOccupees, globalGrilleTarifs);
        const prixSemaine = Number(infos.prix);
        if (!isNaN(prixSemaine) && prixSemaine > 0) {
            loyerTotal += prixSemaine / 7;
        } else {
            tarifTrouve = false;
            break;
        }
        jourCalcul.setDate(jourCalcul.getDate() + 1);
    }

    loyerTotal = Math.round(loyerTotal);
    const totalEstime = (loyerTotal + menage + taxeSejour).toFixed(2);

    estimationBox.style.display = "block";
    if (tarifTrouve) {
        if (lang === 'en') {
            estimationBox.innerHTML = `
                <strong>Estimated stay (${nbNuits} night${nbNuits > 1 ? 's' : ''}):</strong><br>
                Accommodation: €${loyerTotal} + Cleaning: €${menage} + Tourist tax: €${taxeSejour}<br>
                <span class="estimation-total">Estimated total: €${totalEstime}</span>
            `;
        } else {
            estimationBox.innerHTML = `
                <strong>Estimation du séjour (${nbNuits} nuit${nbNuits > 1 ? 's' : ''}) :</strong><br>
                Hébergement : ${loyerTotal} € + Ménage : ${menage} € + Taxe de séjour : ${taxeSejour} €<br>
                <span class="estimation-total">Total estimé : ${totalEstime} €</span>
            `;
        }
        if (estimationInput) estimationInput.value = `${totalEstime} € (${nbNuits} nuits)`;
    } else {
        estimationBox.innerHTML = lang === 'en'
            ? `<strong>Duration:</strong> ${nbNuits} night(s) — Rate upon request (+ €75 cleaning & tourist tax)`
            : `<strong>Durée :</strong> ${nbNuits} nuit(s) — Tarif hébergement sur demande (+ 75 € ménage et taxe de séjour)`;
        if (estimationInput) estimationInput.value = `Sur demande (${nbNuits} nuits)`;
    }
}

document.addEventListener("DOMContentLoaded", function() {
    const inputArrivee = document.getElementById("dateArrivee");
    const inputDepart = document.getElementById("dateDepart");
    const selectAdultes = document.getElementById("nombreAdultes");

    if (inputArrivee && inputDepart) {
        const dateAujourdhui = new Date().toISOString().split('T')[0];
        inputArrivee.setAttribute("min", dateAujourdhui);
        inputDepart.setAttribute("min", dateAujourdhui);

        function actualiserDepart() {
            if (inputArrivee.value) {
                const dateChoisie = new Date(inputArrivee.value + 'T12:00:00');
                dateChoisie.setDate(dateChoisie.getDate() + 1);
                const lendemain = dateChoisie.toISOString().split('T')[0];
                
                setTimeout(() => {
                    inputDepart.setAttribute("min", lendemain);
                    if (inputDepart.value && inputDepart.value < lendemain) {
                        inputDepart.value = "";
                    }
                    verifierEtCalculerSejour();
                }, 50);
            }
        }

        inputArrivee.addEventListener("change", actualiserDepart);
        inputArrivee.addEventListener("blur", actualiserDepart);
        inputDepart.addEventListener("change", verifierEtCalculerSejour);
        if (selectAdultes) selectAdultes.addEventListener("change", verifierEtCalculerSejour);
    }
});