# Polar CLK

## Run on Windows (PowerShell)
    cd $HOME\Downloads
    Expand-Archive .\polar-clk.zip -DestinationPath .\clk -Force
    cd .\clk\polar-w211
    py -m http.server 8000
Open http://localhost:8000 and press Ctrl+F5. Stop with Ctrl+C.
On Linux use: python3 -m http.server 8000
Opening index.html directly will not load the car.

## Credits
Car: "2003 Mercedes-Benz CLK 55 AMG" by Ddiaz Design, CC BY-NC-SA 4.0
https://sketchfab.com/3d-models/2003-mercedes-benz-clk-55-amg-96c1c8f27333453db1cde651bc089708
Changes made in the game: repainted, glass and lights adjusted, wheels and steering wheel animated.
The model page says it is based on a Forza Motorsport 4 model: keep this project private.
three.js and GLTFLoader (MIT license) are in lib/.
