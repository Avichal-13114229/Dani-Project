// dani-project/src/services/fetchNodeServices.jsx

import axios from "axios";

const serverUrl = "http://localhost:3000/";
 
const postData = async (url, body) => {

    try {
        const response = await axios.post(`${serverUrl}${url}`, body);
        console.log("POST URL:", `${serverUrl}${url}`);
        console.log("POST Response:", response.data);
        return response.data;
    } 
    
    catch (error) {
        console.error("Error posting data:", error);
        throw error;
    } 

};

const getData = async (url) => {
    try {
        const response = await axios.get(`${serverUrl}${url}`);
        console.log("GET URL:", `${serverUrl}${url}`);
        console.log("GET Response:", response.data);
        return response.data;
    }

    catch (error) {
        console.error("Error getting data:", error);
        throw error;
    }
};

export { serverUrl, postData, getData };

