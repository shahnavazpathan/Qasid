// Qasid for Windows: opens https://qasid.thevellora.co.in in its own app window (no tabs, no address bar)
// using Microsoft Edge or Google Chrome. It runs in the browser itself, so Google sign-in, saved PANs and
// push alerts work and stay signed in exactly as on the website.
// Build: csc /target:winexe /win32icon:qasid.ico /out:Qasid.exe Qasid.cs   (see desktop/build.py)
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using Microsoft.Win32;

[assembly: AssemblyTitle("Qasid")]
[assembly: AssemblyProduct("Qasid")]
[assembly: AssemblyDescription("Qasid: live IPO GMP, subscription, planner and allotment results")]
[assembly: AssemblyCopyright("MIT License, (c) 2026 shahnavazpathan")]
[assembly: AssemblyVersion("1.2.0.0")]
[assembly: AssemblyFileVersion("1.2.0.0")]

static class Program
{
    const string Url = "https://qasid.thevellora.co.in/#/home";
    static readonly string[] Browsers = { "msedge.exe", "chrome.exe", "brave.exe" };

    [STAThread]
    static int Main(string[] args)
    {
        bool dryRun = args.Length > 0 && args[0] == "--dry-run";
        string browser = FindBrowser();
        string file = browser ?? Url;
        string arguments = browser != null ? "--app=\"" + Url + "\"" : "";
        if (dryRun) { Console.WriteLine(file + " " + arguments); return 0; }
        try
        {
            // No Edge/Chrome/Brave: open the site in the default browser instead
            Process.Start(new ProcessStartInfo(file, arguments) { UseShellExecute = true });
            return 0;
        }
        catch (Exception)
        {
            return 1;
        }
    }

    static string FindBrowser()
    {
        foreach (string exe in Browsers)
        {
            foreach (RegistryKey root in new[] { Registry.CurrentUser, Registry.LocalMachine })
            {
                using (RegistryKey key = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
                {
                    string path = key != null ? key.GetValue(null) as string : null;
                    if (!string.IsNullOrEmpty(path)) { path = path.Trim('"'); if (File.Exists(path)) return path; }
                }
            }
        }
        string[] guesses = {
            @"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe",
            @"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe",
            @"%ProgramFiles%\Google\Chrome\Application\chrome.exe",
            @"%LocalAppData%\Google\Chrome\Application\chrome.exe"
        };
        foreach (string g in guesses)
        {
            string path = Environment.ExpandEnvironmentVariables(g);
            if (File.Exists(path)) return path;
        }
        return null;
    }
}
