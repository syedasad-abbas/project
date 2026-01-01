# Use official nodejs image.
 FROM node:18-alpine

# Set Working Directory.
 WORKDIR /app

# Copy package files first.
 COPY package.json ./

# Install dependencies.
 RUN npm install

# Now copy the rest of the project
 COPY . .


# Expose app port.
 EXPOSE 3000

# Start the app.
 CMD [ "node" , "app.js" ]


