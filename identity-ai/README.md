# BIMO server-side identity verification

This local Python service compares the face in the registration ID with five live camera frames and runs a presentation-attack classifier on each live frame. PHP proxies images to this service; the service does not write uploaded images to disk or log their contents. The existing PHP upload handling and host web-server logs still follow their own temporary-file and retention behavior.

The percentage shown in the UI is an **estimated indicator**, not a probability. The pass/fail decision uses the SFace cosine threshold `0.363` and the anti-spoof check; a passing match is displayed as at least 80%. Do not describe this score as a calibrated identity probability. A face matcher and presentation-attack detector can make mistakes and must not replace staff review or the barangay's legal/privacy procedures.

## Requirements

- Windows x64 with Python 3.11 (64-bit). Python 3.15 is not supported by the pinned computer-vision wheels.
- PHP 8 with the cURL extension enabled.
- MySQL for the existing BIMO application.
- About 40 MB of model downloads and enough CPU/memory to run OpenCV and ONNX Runtime.
- A local HTTPS-capable deployment for camera access on phones; browsers generally require HTTPS or `localhost`.

## First-time setup (PowerShell)

Run these commands from the repository root:

```powershell
py -3.11 -m venv identity-ai\.venv
identity-ai\.venv\Scripts\python.exe -m pip install -r identity-ai\requirements.txt
identity-ai\.venv\Scripts\python.exe identity-ai\download_models.py
```

If PHP rejects large uploads or times out, update the active `php.ini` used by Apache to allow `upload_max_filesize = 6M`, `post_max_size = 32M`, and `max_execution_time = 120`, then restart Apache. The PHP code still enforces its per-image 5 MB limit.

Generate one private key and configure the same value for the PHP web server and this service. Do not commit it or put it in browser JavaScript:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$key = [Convert]::ToBase64String($bytes)
[Environment]::SetEnvironmentVariable('IDENTITY_AI_API_KEY', $key, 'User')
[Environment]::SetEnvironmentVariable('IDENTITY_AI_URL', 'http://127.0.0.1:8011/verify', 'User')
```

Restart Apache after setting the variables so PHP inherits them. Start the inference API in a separate PowerShell window:

```powershell (use this one)
Set-Location 'C:\xampp\htdocs\Smart Barangay 1.3'
$config = Get-Content -Raw 'C:\xampp\private\identity-ai.json' | ConvertFrom-Json
$env:IDENTITY_AI_API_KEY = $config.identity_ai_api_key
.\identity-ai\.venv\Scripts\python.exe -m uvicorn main:app --app-dir identity-ai --host 127.0.0.1 --port 8011
```

```powershell
$env:IDENTITY_AI_API_KEY = [Environment]::GetEnvironmentVariable('IDENTITY_AI_API_KEY', 'User')
identity-ai\.venv\Scripts\python.exe -m uvicorn main:app --app-dir identity-ai --host 127.0.0.1 --port 8011
```

Check that `http://127.0.0.1:8011/health` responds with `{"status":"ready"}` before testing registration or document requests. Keep the service bound to `127.0.0.1` when PHP runs on the same computer.

Some XAMPP Apache processes do not inherit user-scoped environment variables. In that case, create a private JSON configuration outside the website directory; PHP reads it as a fallback:

```powershell
$privateDirectory = 'C:\xampp\private'
New-Item -ItemType Directory -Force -Path $privateDirectory | Out-Null
$identity = [Security.Principal.WindowsIdentity]::GetCurrent().Name
icacls $privateDirectory /inheritance:r /grant:r "$($identity):(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' '*S-1-5-32-544:(OI)(CI)F'
$config = @{
    identity_ai_url = 'http://127.0.0.1:8011/verify'
    identity_ai_api_key = [Environment]::GetEnvironmentVariable('IDENTITY_AI_API_KEY', 'User')
} | ConvertTo-Json -Compress
[IO.File]::WriteAllText(
    (Join-Path $privateDirectory 'identity-ai.json'),
    $config,
    (New-Object System.Text.UTF8Encoding($false))
)
icacls (Join-Path $privateDirectory 'identity-ai.json') /inheritance:r /grant:r "$($identity):R" '*S-1-5-18:R' '*S-1-5-32-544:R'
```

Restart Apache after creating the file. Keep it outside `htdocs`, do not commit it, and do not put the key in browser code. If Apache runs as a different Windows account, grant that account read access to the directory and file. On other hosts, set the environment variables in the PHP server's service environment or configure `IDENTITY_AI_CONFIG_FILE` to point to a protected JSON file with the same two keys.

The AI service must remain running whenever the website is accepting identity verifications. A public deployment should run it on the same VPS/container host or a separate protected server; a shared PHP-only hosting plan usually cannot keep a Python inference process running. The resident's phone or computer does not run the AI service.

## Moving to another computer or host

Copy the project (not the `.venv` folder) to the new host. Install Python 3.11, create a fresh virtual environment, install `identity-ai\requirements.txt`, and run `download_models.py` there. Generate a new random `IDENTITY_AI_API_KEY` and configure it in both the Python service environment and the PHP/Apache environment. Set `IDENTITY_AI_URL` for PHP to the service's `/verify` address, restart both services, and confirm `/health` is ready. Model files and virtual environments should be created on each host; visitors do not need a local AI installation.

If PHP and Python are on different machines, do not expose the service publicly or use plain HTTP over an untrusted network. Bind it to a private interface, restrict firewall access to the PHP host, use TLS, and set `IDENTITY_AI_URL` to that private HTTPS endpoint. The PHP-to-AI key is a service credential and must remain server-side.

## Models and limitations

- YuNet face detection: OpenCV Zoo, MIT licensed.
- SFace face matching: OpenCV Zoo, Apache-2.0 licensed.
- MiniFASNetV2 presentation-attack classifier: the ONNX release published by `yakhyo/face-anti-spoofing`, which is Apache-2.0 licensed and based on MiniVision's Silent-Face-Anti-Spoofing project. Review upstream model/data terms before production deployment.

`download_models.py` fetches the model binaries into the ignored `identity-ai\models` directory. Re-run it on each host; do not commit model binaries. RGB anti-spoof performance varies with camera, lighting, devices, and attack type. The classifier can have false accepts and false rejects; the barangay should test it on its intended devices and retain a manual review path.
