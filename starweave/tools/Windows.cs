using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("小鳐织星")]
[assembly: AssemblyProduct("小鳐织星")]
[assembly: AssemblyVersion("1.3.0.0")]
internal class GameWindow : Form {
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    const string Url = "https://starweave.invalid/play";
    readonly WebView2 browser = new WebView2();
    readonly bool test;
    readonly Timer deadline = new Timer();
    FormWindowState previous;
    Rectangle previousBounds;
    static int exitCode = 0;

    [STAThread]
    static int Main(string[] args) {
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new GameWindow(args.Length == 1 && args[0] == "--smoke"));
        return exitCode;
    }
    GameWindow(bool testing) {
        test = testing;
        Text = "小鳐织星";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = browser.DefaultBackgroundColor = Color.FromArgb(4,68,130);
        StartPosition = FormStartPosition.CenterScreen;
        Size screen = Screen.PrimaryScreen.WorkingArea.Size;
        int w = Math.Min(1440, Math.Min((int)(screen.Width*.91), (int)(screen.Height*1.48)));
        ClientSize = new Size(w, w*9/16);
        MinimumSize = new Size(640,400);
        browser.Dock = DockStyle.Fill;
        Controls.Add(browser);
        if (test) {
            ShowInTaskbar = false;
            Opacity = 0;
            exitCode = 2;
            deadline.Interval = 25000;
            deadline.Tick += delegate { Close(); };
            deadline.Start();
        }
        Shown += delegate { Initialize(); };
    }

    void ToggleFullScreen() {
        if (FormBorderStyle == FormBorderStyle.None) {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = previousBounds;
            WindowState = previous;
        } else {
            previous = WindowState;
            var bounds = Screen.FromControl(this).Bounds;
            WindowState = FormWindowState.Normal;
            previousBounds = Bounds;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = bounds;
        }
    }
    void Failed() {
        exitCode = 1;
        if(!test) MessageBox.Show("游戏窗口未能启动。请确认已安装 Microsoft Edge WebView2 运行时，或直接打开随附的离线网页版。",Text,MessageBoxButtons.OK,MessageBoxIcon.Information);
        Close();
    }
    async void Initialize() {
        try {
            var data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "StarweaveRay", test ? "Smoke" : "Player");
            var env = await CoreWebView2Environment.CreateAsync(null,data);
            await browser.EnsureCoreWebView2Async(env);
            var core = browser.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsPinchZoomEnabled = false;
            core.NewWindowRequested += (s,e) => e.Handled = true;
            core.NavigationStarting += (s,e) => e.Cancel = e.Uri != Url;
            core.NavigationCompleted += (s,e) => { if (!e.IsSuccess) Failed(); };
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (s,e) => {
                if(e.Request.Uri == Url) {
                    var file = Assembly.GetExecutingAssembly().GetManifestResourceStream("game.html");
                    e.Response = env.CreateWebResourceResponse(file,200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
                } else if(!e.Request.Uri.StartsWith("data:")) {
                    e.Response = env.CreateWebResourceResponse(null,404,"Not Found","");
                }
            };
            core.WebMessageReceived += async (s,e) => {
                if(e.Source != Url) return;
                string msg = e.TryGetWebMessageAsString();
                if(msg == "fullscreen") ToggleFullScreen();
                if(msg == "ready" && test){
                    var result = await core.ExecuteScriptAsync(@"(()=>{document.querySelector('[data-do=start]').click();return document.body.dataset.page==='game' && document.querySelectorAll('.node').length>=3 && !!localStorage.getItem('starweave.1')})()");
                    exitCode = result=="true" ? 0 : 3;
                    Close();
                }
            };
            core.Navigate(Url);
        } catch(Exception) { if(!IsDisposed)Failed(); }
    }
}
