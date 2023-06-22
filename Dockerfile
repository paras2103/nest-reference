FROM node:16.17.0
WORKDIR /code
RUN apt-get update && apt-get install -y vim
COPY package.json /code
RUN npm i
COPY . ./
RUN npm run build
#ENTRYPOINT ["/bin/bash", "/code/entrypoint.sh"]
CMD ["npm", "run", "start:prod"]