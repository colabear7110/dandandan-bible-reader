(() => {
  const releaseTime = Date.parse("2026-12-17T07:00:00+09:00");
  const isLocalPreview = location.protocol === "file:";
  const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });

  const form = document.querySelector("#claimForm");
  const nameField = document.querySelector("#recipientName");
  const submit = document.querySelector("#viewCertificate");
  const notice = document.querySelector("#releaseNotice");
  const result = document.querySelector("#certificateResult");
  const image = document.querySelector("#resultImage");
  const save = document.querySelector("#saveCertificate");
  const edit = document.querySelector("#editCertificate");
  const status = document.querySelector("#pageStatus");
  let certificateFile;
  let imageUrl;

  document.querySelector("#churchLogo").src = window.CERTIFICATE_LOGO_DATA;

  function updateAvailability(now = Date.now()) {
    const released = isLocalPreview || now >= releaseTime;
    notice.hidden = released;
    form.hidden = !released || !result.hidden;
    return released;
  }

  updateAvailability();
  window.addEventListener("pageshow", () => updateAvailability());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateAvailability();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submittedAt = Date.now();
    if (submit.disabled || !updateAvailability(submittedAt) || !form.reportValidity()) return;

    const name = nameField.value.trim();
    if (!name) {
      status.textContent = "증서에 들어갈 이름을 입력해 주세요.";
      nameField.focus();
      return;
    }

    const parts = dateFormatter.formatToParts(submittedAt);
    const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const dateLabel = `${year}년 ${month}월 ${day}일`;
    submit.disabled = true;
    status.textContent = "완독증서를 만드는 중이에요.";

    try {
      const blob = await createCertificateImage(name, dateLabel);
      certificateFile = new File([blob], "2026-dandandan-certificate.png", { type: "image/png" });
      imageUrl = URL.createObjectURL(certificateFile);
      image.src = imageUrl;
      image.alt = `2026 단.단.단 성경통독 완독증서. ${name} 님, ${dateLabel}`;
      form.hidden = true;
      result.hidden = false;
      status.textContent = "";
      window.scrollTo(0, 0);
      save.focus({ preventScroll: true });
    } catch {
      status.textContent = "완독증서를 만들지 못했어요. 다시 시도해 주세요.";
    } finally {
      submit.disabled = false;
    }
  });

  edit.addEventListener("click", () => {
    result.hidden = true;
    image.removeAttribute("src");
    URL.revokeObjectURL(imageUrl);
    certificateFile = undefined;
    imageUrl = undefined;
    status.textContent = "";
    updateAvailability();
    nameField.focus();
  });

  save.addEventListener("click", async () => {
    if (!certificateFile) return;
    const file = certificateFile;
    const url = imageUrl;
    const shareData = { files: [file] };
    if (navigator.share && navigator.canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === "AbortError" || imageUrl !== url) return;
      }
    }

    const download = document.createElement("a");
    download.href = url;
    download.download = file.name;
    document.body.append(download);
    download.click();
    download.remove();
  });
})();
