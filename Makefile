start:
	make start-be & make start-fe

start-be:
	cd backend && go run main.go

start-fe:
	cd frontend && npm run dev