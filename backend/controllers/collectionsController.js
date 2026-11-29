import { getCollections } from "../services/collectionsService.js";

// Get collection records
export const getCollectionsController = async (req, res) => {
  try {
    const { day } = req.query;

    const collections = await getCollections(req.staffId, day);

    return res.status(200).json({
      success: true,
      message: "Collections fetched successfully",
      data: collections,
    });
  } catch (error) {
    console.log("error: ", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch collections",
    });
  }
};
