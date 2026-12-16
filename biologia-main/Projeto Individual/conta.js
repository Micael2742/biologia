document.addEventListener('DOMContentLoaded', () => {
  loadAccountProfile();
  loadStudyProgress();
});

async function loadAccountProfile() {
  const accountAction = document.getElementById('accountAction');
  const profileName = document.getElementById('profileName');
  const profileEmail = document.getElementById('profileEmail');
  const profileAvatar = document.getElementById('profileAvatar');
  const client = typeof window.supabaseClientPromise !== 'undefined'
    ? await window.supabaseClientPromise
    : null;

  if (!client) {
    const configError = window.supabaseConfigError;
    profileEmail.textContent = configError?.message === 'Failed to fetch'
      ? 'Não foi possível carregar a configuração. Inicie o projeto com "python server.py".'
      : configError?.message || 'Não foi possível carregar a configuração do Supabase.';
    return;
  }

  try {
    const { data, error } = await client.auth.getUser();
    if (error) throw error;

    const user = data.user;
    if (!user) return;

    const name = user.user_metadata?.name || user.email?.split('@')[0] || 'Estudante';
    profileName.textContent = name;
    profileEmail.textContent = user.email || 'Conta conectada';
    profileAvatar.textContent = name.charAt(0).toUpperCase();
    accountAction.textContent = 'Sair da conta';
    accountAction.href = '#sair';
    accountAction.addEventListener('click', async (event) => {
      event.preventDefault();
      try {
        const { error: signOutError } = await client.auth.signOut();
        if (signOutError) throw signOutError;
        window.location.reload();
      } catch (error) {
        console.error('Falha ao sair da conta:', error);
        profileEmail.textContent = 'Não foi possível sair da conta agora.';
      }
    });
  } catch (error) {
    console.error('Falha ao carregar o perfil:', error);
    profileEmail.textContent = 'Não foi possível carregar a sessão agora.';
  }
}

function loadStudyProgress() {
  let progress = {};
  try {
    progress = JSON.parse(localStorage.getItem('study_progress') || '{}');
  } catch (error) {
    progress = {};
  }
  const subjectScores = progress.subjectScores || {};
  const values = Object.values(subjectScores);
  const totalCorrect = values.reduce((sum, value) => sum + value.correct, 0);
  const totalAttempted = values.reduce((sum, value) => sum + (value.attempted || 0), 0);
  const accuracyRate = totalAttempted ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  document.getElementById('gamesPlayed').textContent = progress.gamesPlayed || 0;
  document.getElementById('questionsCorrect').textContent = totalCorrect;
  document.getElementById('accuracyRate').textContent = `${accuracyRate}%`;

  Object.entries(subjectScores).forEach(([subject, value]) => {
    const label = document.querySelector(`[data-progress-subject="${subject}"]`);
    const bar = document.querySelector(`[data-progress-bar="${subject}"]`);
    if (label) label.textContent = `${value.percent}%`;
    if (bar) bar.style.width = `${value.percent}%`;
  });
}
