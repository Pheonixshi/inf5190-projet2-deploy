
const URL_COMMANDES = '/api/commandes';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value ?? '');
  return date.toLocaleString('sv-SE', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function toOrder(commande) {
  return {
    id: commande.id,
    date: formatDate(commande.date),
    size: commande.size,
    meat: commande.meat,
    vegetables: commande.vegetables ?? [],
  };
}

async function lireReponse(response) {
  if (response.ok) return response.json();
  const body = await response.json().catch(() => ({}));
  throw new Error(body.error || `Erreur du serveur (${response.status})`);
}

export async function fetchCommandes() {
  const data = await lireReponse(await fetch(URL_COMMANDES));
  return data.map(toOrder);
}

export async function createCommande({ size, meat, vegetables }) {
  const response = await fetch(URL_COMMANDES, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ size, meat, vegetables }),
  });
  return toOrder(await lireReponse(response));
}
