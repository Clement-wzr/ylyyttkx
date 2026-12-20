param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

# Build a local asset list once. Never treat an HTTP request as a filesystem path.
$types = @{
    '.html' = 'text/html; charset=utf-8'
    '.css' = 'text/css; charset=utf-8'
    '.js' = 'text/javascript; charset=utf-8'
    '.mjs' = 'text/javascript; charset=utf-8'
    '.json' = 'application/json'
    '.wasm' = 'application/wasm'
    '.bin' = 'application/octet-stream'
    '.task' = 'application/octet-stream'
    '.woff2' = 'font/woff2'
    '.woff' = 'font/woff'
    '.ttf' = 'font/ttf'
    '.otf' = 'font/otf'
    '.jpg' = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.png' = 'image/png'
    '.webp' = 'image/webp'
    '.svg' = 'image/svg+xml'
    '.ico' = 'image/x-icon'
}
$assets = @{}
foreach ($folder in '', 'photos', 'vendor', 'vendor/wasm', 'assets', 'fonts') {
    $directory = Join-Path $PSScriptRoot $folder
    if (!(Test-Path -LiteralPath $directory -PathType Container)) { continue }
    if ((Get-Item -LiteralPath $directory).Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
    foreach ($file in Get-ChildItem -LiteralPath $directory -File) {
        if ($file.Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
        if (!$types.ContainsKey($file.Extension)) { continue }
        $path = '/' + $file.Name
        if ($folder) { $path = '/' + $folder + $path }
        if ($file.Extension -eq '.html' -and $path -ne '/index.html') { continue }
        $assets[$path] = $file
    }
}
if (!$assets['/index.html'] -or !$assets['/hand-worker.js'] -or !$assets['/vendor/vision_bundle.js']) {
    throw '请先完整解压压缩包，再从解压后的文件夹中启动。'
}
$assets['/'] = $assets['/index.html']

function Send-TreeResponse($stream, $header) {
    $lines = $header -split "`r`n"
    $request = $lines[0] -split ' '
    $file = $null
    $type = 'text/plain'
    $length = 0
    $status = '404 Not Found'
    if ($lines -notcontains "Host: 127.0.0.1:$port") {
        $status = '400 Bad Request'
    } elseif ($request[0] -notin 'GET', 'HEAD') {
        $status = '405 Method Not Allowed'
    } elseif ($lines -contains 'Sec-Fetch-Site: cross-site') {
        $status = '403 Forbidden'
    } else {
        $urlPath = [Uri]::UnescapeDataString(($request[1] -split '\?', 2)[0])
        $file = $assets[$urlPath]
        if ($file) {
            $status = '200 OK'
            $type = $types[$file.Extension]
            $file.Refresh()
            $length = $file.Length
        }
    }
    $headers = @(
        "HTTP/1.1 $status"
        "Content-Type: $type"
        "Content-Length: $length"
        'Cache-Control: no-store'
        'Connection: close'
        'Cross-Origin-Resource-Policy: same-origin'
        'X-Content-Type-Options: nosniff'
        '', ''
    ) -join "`r`n"
    $bytes = [Text.Encoding]::ASCII.GetBytes($headers)
    $stream.Write($bytes, 0, $bytes.Length)
    if ($file -and $request[0] -eq 'GET') {
        $body = $file.OpenRead()
        try { $body.CopyTo($stream) } finally { $body.Dispose() }
    }
}

# Loopback only. Let Windows allocate an unused port without URL reservations.
$server = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
$server.ExclusiveAddressUse = $true
$clients = [Collections.ArrayList]::new()
$buffer = [byte[]]::new(16384)
try {
    $server.Start()
    $port = $server.LocalEndpoint.Port
    $url = "http://127.0.0.1:$port/index.html?camera=1"
    Write-Host $url
    Write-Host '请保持此窗口打开。进入网页后，在浏览器中允许使用摄像头。'
    Write-Host '如果浏览器没有自动打开，请复制上方网址到 Edge 或 Chrome。'
    Write-Host '使用结束后，关闭网页和此窗口即可退出。'
    if (!$NoBrowser) {
        try { Start-Process -FilePath $url } catch { Write-Warning $_.Exception.Message }
    }
    while ($true) {
        while ($clients.Count -lt 32 -and $server.Pending()) {
            $client = $server.AcceptTcpClient()
            $client.SendTimeout = 5000
            $null = $clients.Add(@{ socket = $client; header = ''; until = [DateTime]::UtcNow.AddSeconds(6) })
        }
        # A browser may open several connections in advance. An idle one must
        # not delay downloads on the other connections.
        for ($i = $clients.Count - 1; $i -ge 0; $i--) {
            $item = $clients[$i]
            try {
                $stream = $item.socket.GetStream()
                if ($stream.DataAvailable) {
                    $size = $stream.Read($buffer, 0, $buffer.Length)
                    $item.header += [Text.Encoding]::ASCII.GetString($buffer, 0, $size)
                }
                if ($item.header.Contains("`r`n`r`n")) {
                    Send-TreeResponse $stream $item.header
                } elseif ($item.header.Length -lt $buffer.Length -and [DateTime]::UtcNow -lt $item.until) {
                    continue
                }
            } catch [IO.IOException] {
                # The tab was closed or the browser cancelled a request.
            } catch {
                Write-Warning $_.Exception.Message
            }
            $item.socket.Close()
            $clients.RemoveAt($i)
        }
        Start-Sleep -Milliseconds 8
    }
} finally {
    foreach ($item in $clients) { $item.socket.Close() }
    $server.Stop()
}
