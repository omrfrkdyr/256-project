// Student profile: at most 5 sectors can be checked
const boxes = document.querySelectorAll("#studentSectors input");

boxes.forEach((box) => {
  box.addEventListener("change", () => {
    const checked = document.querySelectorAll("#studentSectors input:checked");
    if (checked.length > 5) {
      box.checked = false;
      alert("You can select at most 5 sectors.");
    }
  });
});
