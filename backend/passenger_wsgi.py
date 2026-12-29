"""Passenger WSGI entry point for cPanel's Python application manager."""

from a2wsgi import ASGIMiddleware

from app.main import app as asgi_app

application = ASGIMiddleware(asgi_app)
