// Recorded instruments (CC0, see public/samples/LICENSE.md). Three kits; the data picks one.
export const KITS = {
  club: { kick: "bd_haus", snare: "sn_dolf", hat: "drum_cymbal_closed" },
  bright: { kick: "bd_fat", snare: "elec_hi_snare", hat: "hat_snap" },
  deep: { kick: "bd_808", snare: "sn_generic", hat: "hat_zild" },
};
export const NAMES = [...new Set(Object.values(KITS).flatMap(Object.values)), "drum_splash_soft", "perc_swoosh", "misc_cineboom", "tbd_highkey_c4", "elec_chime"];

// Browser loader: every sample as mono Float32 at the mixer's rate.
export async function loadSamples(base = "/samples/") {
  const decoder = new OfflineAudioContext(1, 1, 44100);
  const entries = await Promise.all(NAMES.map(async (name) => {
    const reply = await fetch(`${base}${name}.flac`);
    if (!reply.ok) throw new Error(`could not load the sound ${name}`);
    return [name, (await decoder.decodeAudioData(await reply.arrayBuffer())).getChannelData(0)];
  }));
  return Object.fromEntries(entries);
}
