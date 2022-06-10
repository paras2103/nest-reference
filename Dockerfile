FROM node:14.3.0
RUN apt-get update && apt-get install -y vim
COPY . /code
WORKDIR /code
RUN npm i
ENTRYPOINT ["/bin/bash", "/code/entrypoint.sh"]
CMD ["npm", "run", "start:prod"]
