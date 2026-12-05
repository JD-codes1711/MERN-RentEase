const {ImageKit} = require("@imagekit/nodejs");

let imageKitClient;

function getImageKitClient(){
    if(!imageKitClient){
        imageKitClient = new ImageKit({
            publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
            privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
            urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
        });
    }

    return imageKitClient;
}

async function uploadFile(files){
    if (
        !process.env.IMAGEKIT_PUBLIC_KEY ||
        !process.env.IMAGEKIT_PRIVATE_KEY ||
        !process.env.IMAGEKIT_URL_ENDPOINT
    ) {
        return {
            url: `data:${files.mimetype};base64,${files.buffer.toString("base64")}`
        };
    }

    const result = await getImageKitClient().upload({
        file: files.buffer.toString("base64"),
        fileName: "images_"+Date.now(),
        folder:"apna_ghar/property_images"
    });
    return result;
}

module.exports = {uploadFile};
