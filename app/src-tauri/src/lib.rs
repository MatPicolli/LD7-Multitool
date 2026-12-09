use tauri_plugin_window_state::StateFlags;

mod db;
mod inicio;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        // Lembra tamanho e posição da janela (ESPECIFICACAO-UX.md, 3.1). Só isso: guardar
        // "decorations" traria de volta a barra do Windows salva antes da barra própria.
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(StateFlags::SIZE | StateFlags::POSITION | StateFlags::MAXIMIZED)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![inicio::pendencias_inicio, db::caminho_dados])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o LD7 Multitool");
}
