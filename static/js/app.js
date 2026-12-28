// Shared behaviour for the three generator forms.
const form = document.querySelector("form[data-endpoint]");
if (form) {
  const status = form.querySelector(".status");
  const button = form.querySelector("[type=submit]");
  const result = document.querySelector(".result");

  const say = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle("error", isError);
  };

  form.querySelectorAll("[data-sample]").forEach((chip) =>
    chip.addEventListener("click", () => { form.elements.text.value = chip.dataset.sample; }));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = form.elements.text;
    if (text && text.value.trim().split(/\s+/).length > Number(text.dataset.maxWords)) {
      say("Please use 25 words or fewer.", true);
      return;
    }
    const options = text
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text.value }) }
      : { method: "POST", body: new FormData(form) };
    button.disabled = true;
    result.hidden = true;
    say("Rendering your video. This can take up to a minute.");
    try {
      const response = await fetch(form.dataset.endpoint, options);
      const data = await response.json();
      const url = data.video_path || data.video_file;
      if (!response.ok || !url) throw new Error(data.error || "Video generation failed.");
      result.querySelector("video").src = url;
      result.querySelector("a").href = url;
      result.hidden = false;
      say("Done.");
    } catch (error) {
      say(error instanceof SyntaxError ? "The server is busy or restarting. Try again in a minute." : error.message, true);
    } finally {
      button.disabled = false;
    }
  });
}
