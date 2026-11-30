$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
$taskWork = Join-Path $taskRoot 'tmp/microscope-video'
New-Item -ItemType Directory -Path $taskWork -Force | Out-Null
$taskStory = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'microscope_story.json') | ConvertFrom-Json
$taskSpeaker = New-Object -ComObject SAPI.SpVoice
foreach ($taskVoice in $taskSpeaker.GetVoices()) {
    if ($taskVoice.GetDescription() -like '*Zira*') { $taskSpeaker.Voice = $taskVoice }
}
$taskSpeaker.Rate = -1
foreach ($taskScene in $taskStory) {
    $taskStream = New-Object -ComObject SAPI.SpFileStream
    $taskStream.Format.Type = 22
    $taskStream.Open((Join-Path $taskWork ($taskScene.id + '.wav')), 3, $false)
    try {
        $taskSpeaker.AudioOutputStream = $taskStream
        [void]$taskSpeaker.Speak($taskScene.narration)
    } finally {
        $taskStream.Close()
    }
    Write-Output ('Narrated: ' + $taskScene.title)
}
