from flask import Flask, render_template
import os


def create_app(test_config=None):
	app = Flask(__name__, static_folder='static', template_folder='templates')

	if test_config is not None:
		app.config.update(test_config)

	@app.route('/')
	def index():
		return render_template('index.html')

	return app


if __name__ == '__main__':
	app = create_app()
	port = int(os.environ.get('PORT', 5000))
	app.run(host='0.0.0.0', port=port, debug=True)
