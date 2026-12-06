const magicModel = require('./magic.model');

const getAssetMap = async () => {
    const assets = await magicModel.getAllAssets();
    const assetMap = {};

    assets.forEach((asset) => {
        const cleanKeyword = (asset.keyword || '').toLowerCase().trim();
        if (cleanKeyword) {
            assetMap[cleanKeyword] = {
                assetUrl: asset.asset_url,
                assetType: asset.asset_type
            };
        }
    });

    return { assetMap };
};

const createAsset = async (keyword, assetUrl, assetType) => {
    const cleanKeyword = keyword.toLowerCase().trim();
    const asset = await magicModel.createAsset(cleanKeyword, assetUrl, assetType);

    return {
        keyword: asset.keyword,
        assetUrl: asset.asset_url,
        assetType: asset.asset_type
    };
};

const getAssetByKeyword = async (keyword) => {
    const cleanKeyword = keyword.toLowerCase().trim();
    const asset = await magicModel.getAssetByKeyword(cleanKeyword);

    if (!asset) {
        return null;
    }

    return {
        keyword: asset.keyword,
        assetUrl: asset.asset_url,
        assetType: asset.asset_type
    };
};

const logTriggerEvent = async (meetingId, userId, keyword, assetUrl, xCoordinate, yCoordinate) => {
    try {
        const loggedTrigger = await magicModel.logTriggerEvent(
            meetingId,
            userId,
            keyword,
            assetUrl,
            xCoordinate,
            yCoordinate
        );
        return loggedTrigger;
    } catch (err) {
        console.error('[magic.service] Error logging trigger event:', err);
        return null;
    }
};

module.exports = {
    getAssetMap,
    createAsset,
    getAssetByKeyword,
    logTriggerEvent
};
