// ===================================
// Supabase
// ===================================

const SUPABASE_URL =
  "https://YOUR_PROJECT_URL.supabase.co";

const SUPABASE_KEY =
  "YOUR_ANON_KEY";

const supabase =
  window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

// ===================================
// State
// ===================================

let vtubers = [];

// ===================================
// DOM
// ===================================

const results =
  document.getElementById("results");

const count =
  document.getElementById("count");

const searchInput =
  document.getElementById("searchInput");

const agencyFilter =
  document.getElementById("agencyFilter");

const form =
  document.getElementById("vtuberForm");

const modal =
  document.getElementById("detailModal");

const modalContent =
  document.getElementById("modalContent");

// ===================================
// Utility
// ===================================

function escapeHtml(str = "") {

  const div =
    document.createElement("div");

  div.textContent = str;

  return div.innerHTML;
}

// ===================================
// Load Data
// ===================================

async function loadVTubers() {

  const { data, error } =
    await supabase
      .from("vtubers")
      .select("*")
      .order("name");

  if (error) {

    console.error(error);

    alert(
      "データの取得に失敗しました"
    );

    return;
  }

  vtubers = data || [];

  filterVTubers();
}

// ===================================
// Render
// ===================================

function render(data) {

  count.textContent =
    `${data.length}件`;

  results.innerHTML =

    `
      <div class="table-header">
        <div>名前</div>
        <div>カラー</div>
        <div>所属</div>
      </div>
    `

    +

    data.map(v => `

      <div
        class="row"
        onclick="showDetail(${v.id})"
      >

        <div>
          ${escapeHtml(v.name)}
        </div>

        <div>
          ${escapeHtml(v.color || "")}
          ×
          ${escapeHtml(v.sub_color || "")}
        </div>

        <div>
          ${escapeHtml(v.agency || "")}
        </div>

      </div>

    `).join("");
}

// ===================================
// Search
// ===================================

function filterVTubers() {

  const keyword =
    searchInput.value
      .trim()
      .toLowerCase();

  const agency =
    agencyFilter.value;

  const filtered =
    vtubers.filter(v => {

      const searchText = `

        ${v.name || ""}
        ${v.furigana || ""}
        ${v.agency || ""}
        ${v.color || ""}
        ${v.sub_color || ""}
        ${v.barrage || ""}

      `.toLowerCase();

      const matchKeyword =
        searchText.includes(keyword);

      const matchAgency =
        !agency ||
        v.agency === agency;

      return (
        matchKeyword &&
        matchAgency
      );

    });

  render(filtered);
}

// ===================================
// Detail Modal
// ===================================

function showDetail(id) {

  const vtuber =
    vtubers.find(
      v => v.id === id
    );

  if (!vtuber) {
    return;
  }

  const youtubeLink =
    vtuber.youtube
      ? `
      <a
        href="${vtuber.youtube}"
        target="_blank"
      >
        YouTube
      </a>
    `
      : "";

  const xLink =
    vtuber.x
      ? `
      <a
        href="${vtuber.x}"
        target="_blank"
      >
        X
      </a>
    `
      : "";

  modalContent.innerHTML =

    `
      <h2>
        ${escapeHtml(vtuber.name)}
      </h2>

      <p>
        ${escapeHtml(
          vtuber.furigana || ""
        )}
      </p>

      <p>

        <strong>
          所属
        </strong>

        <br>

        ${escapeHtml(
          vtuber.agency || ""
        )}

      </p>

      <p>

        <strong>
          カラー
        </strong>

        <br>

        ${escapeHtml(
          vtuber.color || ""
        )}

        ×

        ${escapeHtml(
          vtuber.sub_color || ""
        )}

      </p>

      <div class="barrage-box">

        <strong>
          弾幕
        </strong>

        <br><br>

        ${(vtuber.barrage || "")
          .replace(
            /</g,
            "&lt;"
          )
          .replace(
            />/g,
            "&gt;"
          )
          .replace(
            /\n/g,
            "<br>"
          )}

      </div>

      <div class="modal-links">

        ${youtubeLink}

        ${xLink}

        <button
          class="delete-btn"
          onclick="deleteVtuber(${vtuber.id})"
        >
          削除
        </button>

      </div>
    `;

  modal.showModal();
}

// ===================================
// Close Modal
// ===================================

function closeModal() {

  modal.close();

}

// ===================================
// Delete
// ===================================

async function deleteVtuber(id) {

  const result =
    confirm(
      "このVTuberを削除しますか？"
    );

  if (!result) {
    return;
  }

  const { error } =
    await supabase
      .from("vtubers")
      .delete()
      .eq("id", id);

  if (error) {

    console.error(error);

    alert(
      "削除に失敗しました"
    );

    return;
  }

  modal.close();

  await loadVTubers();
}

// ===================================
// Register
// ===================================

form.addEventListener(
  "submit",
  async (e) => {

    e.preventDefault();

    const payload = {

      name:
        document
          .getElementById("name")
          .value
          .trim(),

      furigana:
        document
          .getElementById("furigana")
          .value
          .trim(),

      agency:
        document
          .getElementById("agency")
          .value
          .trim(),

      color:
        document
          .getElementById("color")
          .value
          .trim(),

      sub_color:
        document
          .getElementById("subColor")
          .value
          .trim(),

      barrage:
        document
          .getElementById("barrage")
          .value
          .trim(),

      youtube:
        document
          .getElementById("youtube")
          .value
          .trim(),

      x:
        document
          .getElementById("x")
          .value
          .trim()

    };

    if (!payload.name) {

      alert(
        "名前を入力してください"
      );

      return;
    }

    const { error } =
      await supabase
        .from("vtubers")
        .insert([payload]);

    if (error) {

      console.error(error);

      alert(
        "登録に失敗しました"
      );

      return;
    }

    form.reset();

    await loadVTubers();

    alert(
      "登録しました"
    );
  }
);

// ===================================
// Events
// ===================================

searchInput.addEventListener(
  "input",
  filterVTubers
);

agencyFilter.addEventListener(
  "change",
  filterVTubers
);

// ===================================
// Init
// ===================================

loadVTubers();