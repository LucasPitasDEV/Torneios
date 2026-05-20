' ============================================================
' INICIAR_TORNEIO.vbs
' Clique duplo neste arquivo para abrir o sistema como
' Administrador automaticamente (necessario para o Wi-Fi).
' ============================================================

' Verifica se ja esta rodando como Admin
Set objShell = CreateObject("Shell.Application")
Set objFSO = CreateObject("Scripting.FileSystemObject")
strDir = objFSO.GetParentFolderName(WScript.ScriptFullName)
strBat = strDir & "\_sistema.bat"

' Verifica se o arquivo _sistema.bat existe antes de relançar
If objFSO.FileExists(strBat) Then
	' Relanca com privilegios de Administrador via UAC
	objShell.ShellExecute "cmd.exe", "/c """ & strBat & """", strDir, "runas", 1
Else
	MsgBox "Arquivo não encontrado:" & vbCrLf & strBat, vbCritical, "Erro: Caminho não encontrado"
End If
