import {test, expect} from '@playwright/test';
import {loadJson} from '../../helpers/file-helpers';
import {validateJsonSchema,compareJsons} from '../../helpers/JSON-helpers';

test.describe("POST Practice Sets API", () => {
    let token: string;

    //generate access_token before all the tests
    test.beforeAll(async ({request}) => {
        const response = await request.post('/token', {
            headers:{ "Content-Type": "application/json" },
            data: {
                username:"username",
                password:"password",
            }
        })
        expect(response.status(), "Auth token request failed").toBe(200);
        const resJSON = await response.json();
        token = resJSON.accessToken;
    })


    test('case1 - Create PracticeSet with all valid data', async ({request}) => {
        //load test data: request payload, expected response for comparing, expected schema to validate response schema
        const payload = loadJson("tests/post-practice-set/provider/case1/payload.json");
        const expectedResponse = loadJson("tests/post-practice-set/case1/provider/response.json");
        const expectedSchema = loadJson("tests/post-practice-set/case1/provider/schema.json");

        //Send actual request
        const response = await request.post('/practice-sets', {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            data: payload
        });

        //quick check for expected status code
        expect(response.status()).toBe(200);
        const resJSON = await response.json();

        //validate JSON schema
        validateJsonSchema(expectedSchema, resJSON);

        //Clean response JSON from dynamic data (id and times)
        let cleanedResJson = resJSON;
        delete cleanedResJson['startedAt'];
        delete cleanedResJson['completedAt'];
        delete cleanedResJson['id'];

        //Compare expected and actual response
        compareJsons(expectedResponse, cleanedResJson);

    });

    //I used previous test, as a chain, to test duplicated title. That's the bad stuff. In real life, I would create first PracticeSet via DB or via another request
    test('case2 - Try to create PracticeSet with duplicated title for the same user', async ({request}) => {
        //load test data: request payload, expected response for comparing, expected schema to validate response schema
        const payload = loadJson("tests/post-practice-set/provider/case1/payload.json");


        //Send actual request
        const response = await request.post('/practice-sets', {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            data: payload
        });

        //quick check for expected status code
        expect(response.status()).toBe(409);

    });



});
