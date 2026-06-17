@echo off
echo ========================================
echo  救生员考核找茬游戏 - Web 构建脚本
echo ========================================
echo.

echo [1/3] 检查 Cocos Creator 命令行工具...
where cocos >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未找到 cocos 命令行工具
    echo 请确保已安装 Cocos Creator 并配置环境变量
    echo 或将 C:\Program Files\CocosDashboard\resources\.editors\Creator\3.8.0\ 添加到 PATH
    pause
    exit /b 1
)

echo [2/3] 开始构建 Web Mobile 版本...
cocos build --platform web-mobile --debug false

if %errorlevel% neq 0 (
    echo [错误] 构建失败
    pause
    exit /b 1
)

echo [3/3] 构建完成！
echo.
echo 输出目录: build\web-mobile\
echo.
echo 您可以使用以下方式运行:
echo   1. 在浏览器中直接打开 build\web-mobile\index.html
echo   2. 或使用本地服务器: python -m http.server 8080
echo.
pause
