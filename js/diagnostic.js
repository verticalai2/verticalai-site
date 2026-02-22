/* ============================================
   Vertical AI — Diagnostic Interactif
   Logique questionnaire, scoring, résultats
   ============================================ */

(function () {
  'use strict';

  // --- Configuration ---
  var FORMSUBMIT_URL = 'https://formsubmit.co/ajax/info@verticalai.ca';
  var BOOKING_URL = 'https://cal.com/steven-fleurent-cdf2xq/30min';
  var MAX_SCORE = 30;

  // --- Questions (10 questions, mapped to 8 categories) ---
  var questions = [
    {
      id: 1,
      category: 'Facturation',
      categoryKey: 'facturation',
      question: 'Comment gérez-vous votre facturation?',
      answers: [
        { text: 'Tout est manuel (papier ou Excel)', score: 0 },
        { text: 'On utilise Excel avec des formules', score: 1 },
        { text: 'On a un logiciel mais utilisé partiellement', score: 2 },
        { text: 'Tout est automatisé dans un logiciel intégré', score: 3 }
      ]
    },
    {
      id: 2,
      category: 'Facturation',
      categoryKey: 'facturation',
      question: 'Comment faites-vous le suivi des factures impayées?',
      answers: [
        { text: "On n'en fait pas vraiment", score: 0 },
        { text: 'On vérifie manuellement de temps en temps', score: 1 },
        { text: "On a un processus mais il dépend d'une personne", score: 2 },
        { text: 'Des rappels automatiques sont envoyés', score: 3 }
      ]
    },
    {
      id: 3,
      category: 'Tâches administratives',
      categoryKey: 'taches_admin',
      question: 'Combien de temps consacrez-vous aux tâches administratives répétitives par semaine?',
      answers: [
        { text: 'Plus de 20 heures', score: 0 },
        { text: '10-20 heures', score: 1 },
        { text: '5-10 heures', score: 2 },
        { text: 'Moins de 5 heures', score: 3 }
      ]
    },
    {
      id: 4,
      category: 'Tableau de bord',
      categoryKey: 'tableau_bord',
      question: 'Avez-vous un tableau de bord pour vos indicateurs clés?',
      answers: [
        { text: 'Non, aucun', score: 0 },
        { text: 'Rapports Excel mis à jour manuellement', score: 1 },
        { text: 'Dashboard pas toujours à jour', score: 2 },
        { text: 'Oui, mis à jour automatiquement', score: 3 }
      ]
    },
    {
      id: 5,
      category: 'Rentabilité',
      categoryKey: 'rentabilite',
      question: 'Comment calculez-vous la rentabilité par service ou produit?',
      answers: [
        { text: 'On ne le fait pas', score: 0 },
        { text: 'Idée générale sans chiffres précis', score: 1 },
        { text: 'Une fois par année', score: 2 },
        { text: 'Mensuellement avec données précises', score: 3 }
      ]
    },
    {
      id: 6,
      category: 'Données',
      categoryKey: 'donnees',
      question: "Où sont stockées vos données d'entreprise?",
      answers: [
        { text: 'Éparpillées (papier, Excel, courriels)', score: 0 },
        { text: 'Principalement dans Excel', score: 1 },
        { text: 'Dans un logiciel mais pas tout', score: 2 },
        { text: 'Centralisé dans un système intégré', score: 3 }
      ]
    },
    {
      id: 7,
      category: 'Données',
      categoryKey: 'donnees',
      question: 'Si un employé clé partait demain, combien de temps faudrait-il pour reconstituer ses connaissances?',
      answers: [
        { text: "Plus d'un mois", score: 0 },
        { text: '2-4 semaines', score: 1 },
        { text: '1-2 semaines', score: 2 },
        { text: "Moins d'une semaine", score: 3 }
      ]
    },
    {
      id: 8,
      category: 'Automatisation',
      categoryKey: 'automatisation',
      question: 'Avez-vous automatisé certains processus dans votre entreprise?',
      answers: [
        { text: 'Non, rien', score: 0 },
        { text: 'Essayé sans succès', score: 1 },
        { text: 'Quelques processus simples', score: 2 },
        { text: 'Plusieurs processus fonctionnent bien', score: 3 }
      ]
    },
    {
      id: 9,
      category: 'Prise de décision',
      categoryKey: 'decision',
      question: 'Comment prenez-vous vos décisions stratégiques?',
      answers: [
        { text: 'Au feeling', score: 0 },
        { text: 'Chiffres de base', score: 1 },
        { text: 'Rapports détaillés périodiquement', score: 2 },
        { text: 'Données en temps réel', score: 3 }
      ]
    },
    {
      id: 10,
      category: 'État général',
      categoryKey: 'etat_general',
      question: "Comment décririez-vous l'état général de votre organisation?",
      answers: [
        { text: 'Chaotique, survie au jour le jour', score: 0 },
        { text: 'Fonctionne mais perte de temps', score: 1 },
        { text: 'Correct mais peut faire mieux', score: 2 },
        { text: 'Bien organisé, on optimise', score: 3 }
      ]
    }
  ];

  // --- 8 Category Config ---
  var categories = [
    { key: 'facturation', label: 'Facturation', maxScore: 6 },
    { key: 'taches_admin', label: 'Tâches administratives', maxScore: 3 },
    { key: 'donnees', label: 'Données', maxScore: 6 },
    { key: 'tableau_bord', label: 'Tableau de bord & indicateurs clés', maxScore: 3 },
    { key: 'rentabilite', label: 'Rentabilité par service/produit', maxScore: 3 },
    { key: 'automatisation', label: 'Automatisation', maxScore: 3 },
    { key: 'decision', label: 'Prise de décision', maxScore: 3 },
    { key: 'etat_general', label: 'État général de l\'organisation', maxScore: 3 }
  ];

  // --- Recommendations per category per level ---
  var categoryRecommendations = {
    facturation: {
      faible: "Votre processus de facturation comporte des zones d'ombre qui entraînent probablement des pertes invisibles — bons non facturés, délais qui s'allongent. C'est souvent là que se cachent les gains les plus rapides.",
      moyen: "Votre facturation fonctionne, mais manque de rigueur systématique. Quelques ajustements de processus permettraient de récupérer des revenus qui glissent entre les mailles.",
      fort: "Votre facturation est bien maîtrisée. Vous pouvez maintenant penser à l'automatiser entièrement pour éliminer le travail manuel résiduel."
    },
    taches_admin: {
      faible: "Une part importante de votre temps (et celui de votre équipe) est probablement absorbée par des tâches répétitives à faible valeur. C'est de l'énergie qui devrait être investie ailleurs.",
      moyen: "Vous avez quelques processus en place, mais l'administration prend encore plus de place qu'elle ne devrait. Des gains de temps significatifs sont à portée.",
      fort: "Vos tâches administratives sont bien contrôlées. L'étape suivante : identifier ce qui peut être automatisé pour libérer encore plus de capacité."
    },
    donnees: {
      faible: "Vos données sont probablement éparpillées entre plusieurs fichiers, outils ou personnes. Sans fondation de données solide, tout le reste est difficile à optimiser — c'est la priorité à adresser en premier.",
      moyen: "Vous collectez de l'information, mais elle n'est pas encore centralisée ni structurée de façon cohérente. Un travail de consolidation ciblé débloquera rapidement de la valeur.",
      fort: "Vos données sont bien organisées. Vous êtes dans une excellente position pour commencer à les exploiter avec des tableaux de bord et des analyses avancées."
    },
    tableau_bord: {
      faible: "Sans indicateurs fiables, les décisions se prennent à l'instinct. Vous découvrez les problèmes quand ils sont déjà coûteux. Un tableau de bord simple changerait fondamentalement votre façon de gérer.",
      moyen: "Vous suivez certains chiffres, mais pas de façon centralisée ou cohérente. Consolider vos indicateurs clés en un seul endroit vous donnera une vue claire en temps réel.",
      fort: "Vous avez une bonne visibilité sur votre performance. L'étape suivante est d'ajouter des alertes automatiques pour agir avant que les problèmes ne se développent."
    },
    rentabilite: {
      faible: "Vous travaillez peut-être fort sur des services qui ne sont pas rentables — sans le savoir. Connaître la marge réelle de chaque service est l'une des informations les plus précieuses qu'une PME puisse avoir.",
      moyen: "Vous avez une idée générale de votre rentabilité, mais pas assez de précision par service ou produit pour optimiser vos priorités. Un niveau de détail supplémentaire pourrait révéler des surprises.",
      fort: "Vous connaissez bien la rentabilité de chaque offre. Vous pouvez maintenant utiliser ces données pour orienter vos efforts commerciaux et augmenter vos marges globales."
    },
    automatisation: {
      faible: "Plusieurs tâches récurrentes dans votre entreprise pourraient être automatisées aujourd'hui avec des outils accessibles. Chaque heure économisée sur ces tâches est une heure réinvestie dans la croissance.",
      moyen: "Vous avez commencé à automatiser certaines choses, mais il reste beaucoup de potentiel inexploité. Un audit rapide de vos processus révélerait les prochains candidats évidents.",
      fort: "Votre niveau d'automatisation est bon. L'étape suivante est d'intégrer de l'intelligence artificielle pour aller au-delà de la simple automatisation vers la prise de décision assistée."
    },
    decision: {
      faible: "Les décisions importantes se prennent probablement sans données fiables à l'appui — ce qui augmente le risque d'erreurs coûteuses. Structurer l'information disponible est la base pour mieux décider.",
      moyen: "Vous prenez des décisions raisonnées, mais pas toujours avec toute l'information disponible. Des outils simples pourraient significativement améliorer la qualité et la rapidité de vos décisions.",
      fort: "Vos décisions sont bien appuyées par des données. L'objectif maintenant : raccourcir encore le délai entre l'information et l'action grâce à des alertes et rapports automatisés."
    },
    etat_general: {
      faible: "Votre organisation fait face à plusieurs défis simultanément, ce qui est épuisant et risqué. La bonne nouvelle : ces défis ont une logique commune, et s'attaquer à la bonne priorité en premier crée un effet d'entraînement positif.",
      moyen: "Votre organisation est fonctionnelle, mais opère en mode réactif plus souvent qu'en mode proactif. Quelques ajustements structurels vous donneraient beaucoup plus de contrôle et de sérénité.",
      fort: "Votre organisation est en bonne santé. Vous êtes dans une position idéale pour passer à la prochaine étape : utiliser vos données pour croître de façon intentionnelle et mesurable."
    }
  };

  // --- State ---
  var currentQuestion = 0;
  var answers = new Array(questions.length).fill(null);

  // --- DOM Elements ---
  var screenQuiz = document.getElementById('screen-quiz');
  var screenForm = document.getElementById('screen-form');
  var screenResults = document.getElementById('screen-results');
  var progressText = document.getElementById('progress-text');
  var progressFill = document.getElementById('progress-fill');
  var questionArea = document.getElementById('question-area');
  var captureForm = document.getElementById('capture-form');

  // --- Initialize ---
  function init() {
    renderQuestion();
    captureForm.addEventListener('submit', handleFormSubmit);
  }

  // --- Render Question ---
  function renderQuestion() {
    var q = questions[currentQuestion];
    var progress = ((currentQuestion + 1) / questions.length) * 100;

    progressText.textContent = 'Question ' + (currentQuestion + 1) + '/' + questions.length;
    progressFill.style.width = progress + '%';

    var container = document.createElement('div');
    container.className = 'question-container';
    container.innerHTML =
      '<p class="text-sm font-medium text-gray-400 mb-2 uppercase tracking-wide">' + q.category + '</p>' +
      '<h2 class="text-xl md:text-2xl font-semibold mb-8" style="color: #1A1A2E;">' + q.question + '</h2>' +
      '<div class="space-y-3" id="answers-list"></div>';

    questionArea.innerHTML = '';
    questionArea.appendChild(container);

    var answersList = container.querySelector('#answers-list');
    q.answers.forEach(function (answer, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer-btn';
      btn.textContent = answer.text;
      btn.addEventListener('click', function () {
        selectAnswer(index, answer.score);
      });
      answersList.appendChild(btn);
    });

    requestAnimationFrame(function () {
      container.classList.add('active');
    });
  }

  // --- Select Answer ---
  function selectAnswer(index, score) {
    answers[currentQuestion] = { index: index, score: score };

    var buttons = questionArea.querySelectorAll('.answer-btn');
    buttons.forEach(function (btn, i) {
      if (i === index) {
        btn.classList.add('selected');
      }
    });

    setTimeout(function () {
      if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        renderQuestion();
      } else {
        showForm();
      }
    }, 300);
  }

  // --- Show Form ---
  function showForm() {
    screenQuiz.classList.add('hidden');
    screenForm.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- Handle Form Submit ---
  function handleFormSubmit(e) {
    e.preventDefault();

    var formData = new FormData(captureForm);

    // Calculate scores
    var totalScore = 0;
    var categoryScores = {};

    categories.forEach(function (cat) {
      categoryScores[cat.key] = 0;
    });

    answers.forEach(function (answer, i) {
      if (answer !== null) {
        totalScore += answer.score;
        var q = questions[i];
        if (categoryScores[q.categoryKey] !== undefined) {
          categoryScores[q.categoryKey] += answer.score;
        }
      }
    });

    // Add hidden data to form
    formData.append('Score Total', totalScore + '/' + MAX_SCORE);

    categories.forEach(function (cat) {
      formData.append('Score ' + cat.label, categoryScores[cat.key] + '/' + cat.maxScore);
    });

    questions.forEach(function (q, i) {
      var answerText = answers[i] !== null ? q.answers[answers[i].index].text : 'Non répondu';
      formData.append('Q' + (i + 1) + ' - ' + q.category, answerText);
    });

    var level = getLevel(totalScore);
    formData.append('Niveau', level.label);

    var submitBtn = captureForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours...';

    fetch(FORMSUBMIT_URL, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
      .then(function () {
        showResults(totalScore, categoryScores);
      })
      .catch(function () {
        showResults(totalScore, categoryScores);
      });
  }

  // --- Get Level (global score description) ---
  function getLevel(score) {
    var pct = score / MAX_SCORE;
    if (pct <= 0.33) {
      return {
        label: 'Attention requise',
        color: '#DC2626',
        message: "Plusieurs aspects de votre organisation méritent une attention prioritaire. Ce n'est pas un jugement — c'est une réalité que beaucoup de PME vivent sans le savoir. La bonne nouvelle : chaque point identifié ici est corrigeable avec la bonne approche."
      };
    } else if (pct <= 0.59) {
      return {
        label: 'Potentiel à débloquer',
        color: '#D97706',
        message: "Vous avez des bases en place, mais des fuites importantes freinent votre rentabilité. Ce portrait est courant chez les PME en croissance qui n'ont pas encore eu le temps de structurer leurs systèmes. Quelques interventions ciblées peuvent changer la donne rapidement."
      };
    } else if (pct <= 0.79) {
      return {
        label: 'Bonne gestion',
        color: '#2E75B6',
        message: "Votre entreprise est bien gérée sur plusieurs fronts. Il reste des zones d'optimisation concrètes qui, une fois adressées, libéreront du temps et amélioreront votre rentabilité de façon significative."
      };
    } else {
      return {
        label: 'Organisation solide',
        color: '#10B981',
        message: "Vous avez bâti une organisation solide. L'étape suivante est d'automatiser ce qui fonctionne déjà bien et de laisser l'IA amplifier vos résultats sans alourdir votre équipe."
      };
    }
  }

  // --- Get Category Level ---
  function getCategoryLevel(score, max) {
    var pct = score / max;
    if (pct <= 0.40) return 'faible';
    if (pct <= 0.70) return 'moyen';
    return 'fort';
  }

  // --- Get Color for Category Level ---
  function getCategoryColor(level) {
    if (level === 'faible') return '#DC2626';
    if (level === 'moyen') return '#D97706';
    return '#10B981';
  }

  // --- Get Main Recommendation ---
  function getMainRecommendation(categoryScores) {
    var hasRed = false;
    var hasOrange = false;
    var worstRedKey = null;
    var worstRedPct = 1;
    var worstOrangeKey = null;
    var worstOrangePct = 1;

    categories.forEach(function (cat) {
      var score = categoryScores[cat.key];
      var pct = score / cat.maxScore;
      var level = getCategoryLevel(score, cat.maxScore);

      if (level === 'faible') {
        hasRed = true;
        if (pct < worstRedPct) {
          worstRedPct = pct;
          worstRedKey = cat.key;
        }
      } else if (level === 'moyen') {
        hasOrange = true;
        if (pct < worstOrangePct) {
          worstOrangePct = pct;
          worstOrangeKey = cat.key;
        }
      }
    });

    if (hasRed && worstRedKey) {
      var catLabel = getCategoryLabel(worstRedKey);
      return {
        type: 'red',
        text: "Notre recommandation : commencer par " + catLabel + ". C'est là que l'impact sera le plus rapide et le plus visible pour votre équipe et votre rentabilité."
      };
    } else if (hasOrange && worstOrangeKey) {
      var catLabel2 = getCategoryLabel(worstOrangeKey);
      return {
        type: 'orange',
        text: "Votre priorité : consolider " + catLabel2 + ". Vous avez déjà les bases — il s'agit maintenant de les renforcer pour éviter que ces zones ne deviennent des freins."
      };
    } else {
      return {
        type: 'green',
        text: "Vous avez bâti quelque chose de solide. L'étape logique est d'automatiser et d'intégrer l'IA pour amplifier ce qui fonctionne déjà bien, sans ajouter de complexité."
      };
    }
  }

  // --- Helper: get label from key ---
  function getCategoryLabel(key) {
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].key === key) return categories[i].label;
    }
    return key;
  }

  // --- Show Results ---
  function showResults(totalScore, categoryScores) {
    screenForm.classList.add('hidden');
    screenResults.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    var level = getLevel(totalScore);

    // Circular gauge
    var circumference = 2 * Math.PI * 72;
    var offset = circumference - (totalScore / MAX_SCORE) * circumference;

    document.getElementById('gauge-fill').style.strokeDasharray = circumference;
    document.getElementById('gauge-fill').style.strokeDashoffset = circumference;
    document.getElementById('gauge-fill').setAttribute('stroke', level.color);

    setTimeout(function () {
      document.getElementById('gauge-fill').style.strokeDashoffset = offset;
    }, 100);

    document.getElementById('score-number').textContent = totalScore;
    document.getElementById('score-number').style.color = level.color;
    document.getElementById('level-label').textContent = level.label;
    document.getElementById('level-label').style.color = level.color;
    document.getElementById('level-message').textContent = level.message;

    // Category cards
    var cardsContainer = document.getElementById('category-cards');
    cardsContainer.innerHTML = '';

    categories.forEach(function (cat) {
      var score = categoryScores[cat.key];
      var percentage = (score / cat.maxScore) * 100;
      var catLevel = getCategoryLevel(score, cat.maxScore);
      var color = getCategoryColor(catLevel);
      var rec = categoryRecommendations[cat.key][catLevel];

      var card = document.createElement('div');
      card.className = 'card bg-white p-5 md:p-6';
      card.innerHTML =
        '<div class="flex justify-between items-center mb-3">' +
          '<h4 class="font-semibold text-sm md:text-base" style="color: #1A1A2E;">' + cat.label + '</h4>' +
          '<span class="text-sm font-bold" style="color: ' + color + ';">' + score + '/' + cat.maxScore + '</span>' +
        '</div>' +
        '<div class="category-bar-track mb-4">' +
          '<div class="category-bar-fill" style="width: 0%; background: ' + color + ';" data-width="' + percentage + '%"></div>' +
        '</div>' +
        '<p class="text-sm leading-relaxed" style="color: #4B5563;">' + rec + '</p>';

      cardsContainer.appendChild(card);
    });

    // Animate category bars
    setTimeout(function () {
      var fills = cardsContainer.querySelectorAll('.category-bar-fill');
      fills.forEach(function (fill) {
        fill.style.width = fill.getAttribute('data-width');
      });
    }, 200);

    // CTA link
    document.getElementById('cta-booking').setAttribute('href', BOOKING_URL);
  }

  // --- Start ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
