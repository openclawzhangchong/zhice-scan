const id = process.env['APP_ID'];
const CARD_APP = false;
module.exports = {
    replace: [[/CARD_APP/g, !!CARD_APP]]
};
