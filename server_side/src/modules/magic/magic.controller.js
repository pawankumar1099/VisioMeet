const { successResponse, errorResponse } = require('../../utils/apiResponse');
const magicService = require('./magic.service');

const getAssets = async (req, res, next) => {
    try {
        const assetMapResult = await magicService.getAssetMap();
        return successResponse(res, assetMapResult, 200);
    } catch (error) {
        next(error);
    }
};

const createAsset = async (req, res, next) => {
    try {
        const { keyword, assetUrl, assetType } = req.body;

        if (!keyword || !assetUrl || !assetType) {
            return errorResponse(res, 'MISSING_FIELDS', 'keyword, assetUrl and assetType are required', 400);
        }

        const newAsset = await magicService.createAsset(keyword, assetUrl, assetType);
        return successResponse(res, newAsset, 201);
    } catch (error) {
        next(error);
    }
};

const getAssetByKeyword = async (req, res, next) => {
    try {
        const { keyword } = req.params;
        const asset = await magicService.getAssetByKeyword(keyword);

        if (!asset) {
            return errorResponse(res, 'ASSET_NOT_FOUND', 'Ye keyword ke liye koi asset exist nhi karta', 404);
        }

        return successResponse(res, asset, 200);
    } catch (error) {
        next(error);
    }
};

const logTrigger = async (req, res, next) => {
    try {
        const { meetingId, triggeredBy, keyword, assetUrl, xCoordinate, yCoordinate } = req.body;

        const userId = triggeredBy || (req.user && req.user.userId);

        const loggedTrigger = await magicService.logTriggerEvent(
            meetingId,
            userId,
            keyword,
            assetUrl,
            xCoordinate,
            yCoordinate
        );

        return successResponse(res, loggedTrigger, 201);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAssets,
    createAsset,
    getAssetByKeyword,
    logTrigger
};
