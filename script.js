const API_URL = 'https://api.exchangerate-api.com/v4/latest/';
let tauxCache = {};
let historique = [];

// Charger l'historique depuis le stockage local
function chargerHistorique() {
    const stockage = localStorage.getItem('historiqueConversion');
    if (stockage) {
        historique = JSON.parse(stockage);
        afficherHistorique();
    }
}

// Sauvegarder l'historique
function sauvegarderHistorique() {
    localStorage.setItem('historiqueConversion', JSON.stringify(historique));
}

// Obtenir les taux de change
async function obtenirTaux(devise) {
    if (tauxCache[devise]) {
        return tauxCache[devise];
    }
    
    try {
        const response = await fetch(API_URL + devise);
        const data = await response.json();
        tauxCache[devise] = data.rates;
        return data.rates;
    } catch (error) {
        console.error('Erreur API:', error);
        return null;
    }
}

// Convertir
async function convertir() {
    const montant = parseFloat(document.getElementById('montant').value);
    const devise1 = document.getElementById('monnaie1').value;
    const devise2 = document.getElementById('monnaie2').value;
    const resultatDiv = document.getElementById('resultat');
    const loading = document.getElementById('loading');
    const btnConv = document.getElementById('conv');

    if (!montant || montant <= 0) {
        resultatDiv.style.display = 'block';
        resultatDiv.style.background = '#ffebee';
        resultatDiv.style.color = '#c62828';
        resultatDiv.textContent = 'Veuillez entrer un montant valide';
        return;
    }

    btnConv.disabled = true;
    loading.textContent = 'Chargement des taux...';
    resultatDiv.style.display = 'none';

    const taux = await obtenirTaux(devise1);
    
    loading.textContent = '';
    btnConv.disabled = false;

    if (!taux) {
        resultatDiv.style.display = 'block';
        resultatDiv.style.background = '#ffebee';
        resultatDiv.style.color = '#c62828';
        resultatDiv.textContent = 'Erreur de connexion à l\'API';
        return;
    }

    const tauxConversion = taux[devise2];
    const resultat = (montant * tauxConversion).toFixed(2);

    resultatDiv.style.display = 'block';
    resultatDiv.style.background = '#e8f5e9';
    resultatDiv.style.color = '#2e7d32';
    resultatDiv.innerHTML = `
        ${montant} ${devise1} = <strong>${resultat} ${devise2}</strong>
        <br><small>Taux: 1 ${devise1} = ${tauxConversion.toFixed(4)} ${devise2}</small>
    `;

    // Ajouter à l'historique
    ajouterAHistorique(montant, devise1, resultat, devise2, tauxConversion);
}

// Ajouter à l'historique
function ajouterAHistorique(montant, devise1, resultat, devise2, taux) {
    const conversion = {
        id: Date.now(),
        date: new Date().toLocaleString('fr-FR'),
        montant: montant,
        devise1: devise1,
        resultat: resultat,
        devise2: devise2,
        taux: taux
    };
    
    historique.unshift(conversion);
    
    // Limiter à 50 conversions
    if (historique.length > 50) {
        historique = historique.slice(0, 50);
    }
    
    sauvegarderHistorique();
    afficherHistorique();
}

// Afficher l'historique
function afficherHistorique() {
    const liste = document.getElementById('historique-liste');
    
    if (historique.length === 0) {
        liste.innerHTML = '<li class="aucun-historique">Aucune conversion effectuée</li>';
        return;
    }
    
    liste.innerHTML = historique.map(item => `
        <li class="historique-item">
            <div class="historique-details">
                <div class="historique-date">${item.date}</div>
                <div class="historique-conversion">
                    ${item.montant} ${item.devise1} → ${item.resultat} ${item.devise2}
                </div>
                <small>Taux: 1 ${item.devise1} = ${item.taux.toFixed(4)} ${item.devise2}</small>
            </div>
            <button class="btn-effacer" onclick="effacerConversion(${item.id})">✕</button>
        </li>
    `).join('');
}

// Effacer une conversion
function effacerConversion(id) {
    historique = historique.filter(item => item.id !== id);
    sauvegarderHistorique();
    afficherHistorique();
}

// Échanger les devises
document.getElementById('echange').addEventListener('click', () => {
    const monnaie1 = document.getElementById('monnaie1');
    const monnaie2 = document.getElementById('monnaie2');
    const temp = monnaie1.value;
    monnaie1.value = monnaie2.value;
    monnaie2.value = temp;
});

// Bouton convertir
document.getElementById('conv').addEventListener('click', convertir);

// Conversion avec Enter
document.getElementById('montant').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        convertir();
    }
});

// Navigation
document.getElementById('lien-historique').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('section-convertisseur').style.display = 'none';
    document.getElementById('section-historique').classList.add('active');
});

document.getElementById('lien-convertisseur').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('section-convertisseur').style.display = 'block';
    document.getElementById('section-historique').classList.remove('active');
});

// Charger l'historique au démarrage
chargerHistorique();