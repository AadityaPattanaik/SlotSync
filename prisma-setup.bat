@echo off
echo Installing Prisma ORM v6...
npm install --save-dev prisma@6 && npm install @prisma/client@6
echo.
echo Running db push...
node_modules\.bin\prisma db push
echo.
echo Running generate...
node_modules\.bin\prisma generate
echo.
echo Done!
