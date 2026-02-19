use tauri::Manager;
use tauri_plugin_shell::ShellExt;

/// Poll localhost:3456 until the Express server responds, up to max_retries.
async fn wait_for_server(max_retries: u32, delay_ms: u64) -> bool {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(2))
        .build()
        .unwrap();

    for attempt in 1..=max_retries {
        match client.get("http://localhost:3456").send().await {
            Ok(resp) if resp.status().is_success() => {
                println!("[sidecar] Server ready after {} attempt(s)", attempt);
                return true;
            }
            _ => {
                println!(
                    "[sidecar] Waiting for server... attempt {}/{}",
                    attempt, max_retries
                );
                tokio::time::sleep(std::time::Duration::from_millis(delay_ms)).await;
            }
        }
    }
    false
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let shell = app.shell();

            // Spawn the sidecar binary. Tauri resolves the correct platform-
            // specific binary from the externalBin config automatically.
            let (mut _rx, child) = shell
                .sidecar("ai-packaged-sidecar")
                .expect("failed to create sidecar command")
                .args(["--no-open", "--port", "3456"])
                .spawn()
                .expect("failed to spawn sidecar");

            // Store the child process so we can kill it on shutdown
            app.manage(SidecarChild(std::sync::Mutex::new(Some(child))));

            // Wait for server in background, then tell webview to navigate
            let app_handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let ready = wait_for_server(30, 500).await;
                if ready {
                    // The window URL is already pointed at localhost:3456.
                    // Reload the webview so it picks up the now-ready server.
                    if let Some(window) = app_handle.get_webview_window("main") {
                        let _ = window.eval("window.location.reload()");
                    }
                } else {
                    eprintln!("[sidecar] Server did not start in time");
                }
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::Destroyed = event {
                // Kill the sidecar process when the window closes
                let app = window.app_handle();
                if let Some(state) = app.try_state::<SidecarChild>() {
                    if let Ok(mut guard) = state.0.lock() {
                        if let Some(child) = guard.take() {
                            let _ = child.kill();
                            println!("[sidecar] Process terminated");
                        }
                    }
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

/// Wrapper to store the sidecar child process handle in Tauri's managed state.
struct SidecarChild(std::sync::Mutex<Option<tauri_plugin_shell::process::CommandChild>>);
