fetch('releases.json').then(r => { if (!r.ok) throw new Error('Release unavailable'); return r.json(); }).then(release => {
  updateDownloadCount(release);
}).catch(() => { /* The generated links and access notices remain usable without JavaScript or metadata. */ });

// GitHub counts completed release-asset downloads across all published versions.
// No visitor tracking or click-based estimates are used.
async function updateDownloadCount(release) {
  const totalElement = document.querySelector('[data-download-total]');
  if (!totalElement) return;
  const czech = document.documentElement.lang === 'cs';
  if (release.access === 'restricted') {
    totalElement.textContent = czech ? 'není veřejný' : 'not public';
    totalElement.title = czech ? 'Soukromý repozitář nezveřejňuje počet stažení.' : 'The private repository does not expose public download counts.';
    return;
  }
  try {
    const repository = release.repository || 'rathousky-pro/file-compass-web';
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) throw new Error('Invalid release repository');
    let total = 0;
    for (let page = 1; ; page++) {
      const response = await fetch('https://api.github.com/repos/' + repository + '/releases?per_page=100&page=' + page, {headers: {Accept: 'application/vnd.github+json'}});
      if (!response.ok) throw new Error('Download count unavailable');
      const releases = await response.json();
      if (!Array.isArray(releases)) throw new Error('Invalid releases');
      for (const release of releases) {
        for (const asset of release.assets || []) {
          if (/\.(zip|exe)$/i.test(asset.name) && Number.isSafeInteger(asset.download_count) && asset.download_count >= 0) {
            total += asset.download_count;
          }
        }
      }
      if (releases.length < 100) break;
    }
    totalElement.textContent = new Intl.NumberFormat(czech ? 'cs-CZ' : 'en-US').format(total);
    totalElement.title = czech ? 'Stažení ZIP a EXE ze všech vydání na GitHubu' : 'ZIP and EXE downloads across all GitHub releases';
  } catch {
    totalElement.textContent = czech ? 'nedostupné' : 'unavailable';
  }
}

function openVerification(){
 if(location.hash==='#verify') document.getElementById('verify').open=true;
}
window.addEventListener('hashchange',openVerification);
openVerification();
